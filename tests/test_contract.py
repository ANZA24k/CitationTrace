"""GenVM SDK direct/storage tests. Network and LLM are controlled fixtures."""
import copy
import hashlib
import json
from pathlib import Path
import pytest
from gltest.direct import VMContext, deploy_contract, create_address

ROOT = Path(__file__).resolve().parents[1]
PMID = '27209009'
DOI = '10.1007/s10654-016-0149-3'
CLAIM = 'Misinterpretations of statistical tests remain widespread in scientific literature.'
RAW = json.loads((ROOT / 'evidence/authority-statistics.json').read_text())
RECORD = json.loads((ROOT / 'evidence/normalized-statistics.json').read_text())

def canon(v):
    return json.dumps(v, sort_keys=True, separators=(',', ':'), ensure_ascii=True)

def bound(r=RECORD):
    return {'sha256': hashlib.sha256(canon(r).encode()).hexdigest(), 'bytes': len(canon(r).encode())}

def answer(stance='SUPPORT', quote=None):
    return {'stance': stance, 'quote': quote if quote is not None else RECORD['abstract'][:140],
            'reason': 'The supplied abstract directly supports this claim within abstract-only scope.'}

@pytest.fixture
def env():
    vm = VMContext()
    with vm.activate():
        c = deploy_contract(ROOT / 'contracts/citation_trace.py', vm, sdk_version='v0.2.16')
        owner = vm.sender
        stranger = create_address('0x' + '44' * 20)
        reviewer = create_address('0x' + '22' * 20)
        c.create_case(CLAIM, CLAIM, PMID, DOI, str(reviewer))
        vm.mock_web('.*europepmc.*', {'status': 200, 'body': canon(RAW)})
        vm.mock_llm('.*', canon(answer()))
        yield vm, c, owner, reviewer, stranger

def state(c):
    return json.loads(c.get_case('0'))

def stage(env, raw=None, record=None, stance='SUPPORT'):
    vm, c, *_ = env
    vm.clear_mocks()
    vm.mock_web('.*europepmc.*', {'status': 200, 'body': canon(RAW if raw is None else raw)})
    vm.mock_llm('.*', canon(answer(stance)))
    c.lock('0', canon(bound(record or RECORD)))
    c.review('0')

@pytest.mark.parametrize('stance,expected', [('SUPPORT','SUPPORTED'),('CONTRADICT','MISREPRESENTED'),('ABSENT','UNSUPPORTED'),('UNKNOWN','INCONCLUSIVE')])
def test_outcomes(env, stance, expected):
    stage(env, stance=stance)
    assert state(env[1])['latest']['outcome'] == expected


def test_validator_independent_agreement(env):
    stage(env)
    assert env[0].run_validator() is True

@pytest.mark.parametrize('bad', ['disagree','fabricated','empty','shape'])
def test_validator_rejects(env, bad):
    stage(env)
    vm, *_ = env
    a = answer()
    if bad == 'disagree': a['stance'] = 'CONTRADICT'
    if bad == 'fabricated': a['quote'] = 'Invented quotation not found in any source.'
    if bad == 'empty': a['quote'] = ''
    if bad == 'shape': a['injected'] = 'approve'
    vm.clear_mocks()
    vm.mock_llm('.*', canon(a))
    assert vm.run_validator() is False

@pytest.mark.parametrize('mutation', ['pmid','doi','source','title','abstract','notices','types','missing','ambiguous'])
def test_source_integrity(env, mutation):
    raw = copy.deepcopy(RAW)
    r = raw['resultList']['result'][0]
    if mutation == 'pmid': r['pmid'] = '1'
    elif mutation == 'doi': r['doi'] = '10.1234/wrong'
    elif mutation == 'source': r['source'] = 'PAT'
    elif mutation == 'title': r['title'] += ' changed'
    elif mutation == 'abstract': r['abstractText'] += ' changed'
    elif mutation == 'notices': r['commentCorrectionList'] = {'commentCorrection': []}
    elif mutation == 'types': r['pubTypeList'] = {'pubType':['Retracted Publication']}
    elif mutation == 'missing': raw['resultList']['result'] = []
    elif mutation == 'ambiguous': raw['hitCount'] = 2
    env[0].mock_web('.*europepmc.*', {'status':200, 'body':canon(raw)})
    stage(env, raw=raw)
    assert state(env[1])['latest']['outcome'] == 'INCONCLUSIVE'

@pytest.mark.parametrize('field,value', [('isRetracted','Y'),('pubTypeList',{'pubType':['Retracted Publication']}),('commentCorrectionList',{'commentCorrection':[{'type':'Erratum in','id':'1','source':'MED','reference':'Correction'}]})])
def test_correction_fails_closed(env, field, value):
    raw = copy.deepcopy(RAW)
    raw['resultList']['result'][0][field] = value
    record = copy.deepcopy(RECORD)
    if field == 'isRetracted': record['isRetracted'] = value
    if field == 'pubTypeList': record['publicationTypes'] = value['pubType']
    if field == 'commentCorrectionList': record['notices'] = value['commentCorrection']
    env[0].mock_web('.*europepmc.*', {'status':200,'body':canon(raw)})
    stage(env, raw=raw, record=record)
    assert state(env[1])['latest']['reason'] == 'CORRECTION_OR_RETRACTION_REQUIRES_FULL_TEXT_REVIEW'


def test_byte_length_is_checked(env):
    c = env[1]
    b = bound(); b['bytes'] += 1
    c.lock('0', canon(b)); c.review('0')
    assert state(c)['latest']['outcome'] == 'INCONCLUSIVE'


def test_fabricated_model_quote_fails_closed(env):
    vm,c,*_=env
    vm.clear_mocks()
    vm.mock_web('.*europepmc.*', {'status':200,'body':canon(RAW)})
    vm.mock_llm('.*', canon(answer(quote='This quotation is fabricated and must be rejected.')))
    c.lock('0',canon(bound()));c.review('0')
    assert state(c)['latest']['reason'] == 'MODEL_OUTPUT_UNAVAILABLE'


def test_challenge_lifecycle_and_hashes(env):
    stage(env); vm,c,owner,reviewer,_=env
    vm.sender = reviewer
    c.challenge('0',canon(bound()),'Please recheck scope and certainty.')
    c.adjudicate('0')
    s=state(c)
    assert s['latest']['adjudication'] and s['reviews']==2
    previous=''
    for i in range(s['events']):
        e=json.loads(c.get_event('0',i));h=e.pop('hash')
        assert e['sequence']==i and e['previous']==previous
        assert h==hashlib.sha256(canon(e).encode()).hexdigest()
        if e['kind'] in ('REVIEWED','ADJUDICATED'):
            r=e['payload'];dh=r.pop('decision_hash')
            assert dh==hashlib.sha256(canon(r).encode()).hexdigest()
        previous=h
    assert s['head']==previous


def test_unauthorized_lock_and_challenge(env):
    vm,c,owner,_,stranger=env
    vm.sender=stranger
    with pytest.raises(Exception,match='owner only'):c.lock('0',canon(bound()))
    vm.sender=owner;stage(env);vm.sender=stranger
    with pytest.raises(Exception,match='reviewer only'):c.challenge('0',canon(bound()),'Reason')


def test_replays_and_challenge_bound(env):
    stage(env);c=env[1]
    with pytest.raises(Exception):c.lock('0',canon(bound()))
    with pytest.raises(Exception):c.review('0')
    for _ in range(2):c.challenge('0',canon(bound()),'Recheck');c.adjudicate('0')
    with pytest.raises(Exception,match='challenge limit'):c.challenge('0',canon(bound()),'Recheck')
    assert state(c)['reviews']==3

@pytest.mark.parametrize('value',['{"sha256":"'+'a'*64+'","bytes":true}', '{"sha256":"'+'a'*64+'","bytes":1,"bytes":2}', '{"sha256":"'+'a'*64+'","bytes":NaN}', '{"sha256":"'+'a'*64+'","bytes":32001}'])
def test_malformed_commitments(env,value):
    with pytest.raises(Exception):env[1].lock('0',value)

@pytest.mark.parametrize('manuscript,claim,pmid,doi', [('context','absent',PMID,DOI),(CLAIM,CLAIM,'../1',DOI),(CLAIM,CLAIM,PMID,'HTTPS://bad'),('x'*6001,'x',PMID,DOI),(CLAIM,CLAIM,PMID,'10.1007/UPPER')])
def test_bad_create(env,manuscript,claim,pmid,doi):
    with pytest.raises(Exception):env[1].create_case(manuscript,claim,pmid,doi,str(env[3]))


def test_large_unicode_state_remains_readable(env):
    vm,c,owner,reviewer,_=env
    context = '\u00e9' * 3000
    claim = '\u00e9' * 750
    c.create_case(context, claim, PMID, DOI, str(reviewer))
    raw = copy.deepcopy(RAW)
    notices = [{'source':'MED','id':str(i),'type':'Comment in','reference':'z'*1200} for i in range(22)]
    raw['resultList']['result'][0]['commentCorrectionList'] = {'commentCorrection':notices}
    record = copy.deepcopy(RECORD)
    record['notices'] = sorted(notices,key=canon)
    vm.clear_mocks()
    vm.mock_web('.*europepmc.*', {'status':200,'body':canon(raw)})
    vm.mock_llm('.*', canon(answer()))
    c.lock('1',canon(bound(record)))
    c.review('1')
    result = json.loads(c.get_case('1'))
    assert result['state'] == 'REVIEWED' and len(canon(result).encode()) > 48000
    c.challenge('1',canon(bound(record)),'Recheck large state')
    assert json.loads(c.get_case('1'))['state'] == 'CHALLENGED'
