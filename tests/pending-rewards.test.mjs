import assert from 'node:assert/strict';
import test from 'node:test';
import { selectPendingRewards } from '../js/domain/reward-groups.js';
import { buildPendingRewardsPrintHTML } from '../js/reports/pending-rewards.js';

const student = { prefix: 'นาย', name: 'สมชาย ใจดี', grade: 'ม.6', room: '10' };
const awards = () => [
    { competition: 'สวดมนต์ระดับจังหวัด', rank: 'ชนะเลิศ', level: 'ระดับจังหวัด', isGetReward: false,
        onBehalfOf: ['งานแนะแนว'], students: [student], teachers: [{ name: 'ครูจังหวัด' }] },
    { competition: 'สวดมนต์ระดับชาติ', rank: 'ชนะเลิศ', level: 'ระดับชาติ', isGetReward: false,
        onBehalfOf: ['งานแนะแนว'], students: [{ ...student }], teachers: [] },
    { competition: 'รับรางวัลไปแล้ว', rank: 'ชนะเลิศ', level: 'ระดับชาติ', isGetReward: true, students: [student] },
    { competition: 'เกียรติบัตรเข้าร่วม', rank: 'เข้าร่วม', level: 'ระดับชาติ', isGetReward: false, students: [student] },
    { competition: 'โรงเรียนสิ่งแวดล้อมศึกษา', rank: 'ระดับดีมาก', level: 'ระดับชาติ', isGetReward: false,
        onBehalfOf: ['ไม่มีกลุ่มสาระ'], students: [], teachers: [] },
    { competition: 'แต่งกลอนระดับเขต', rank: 'ชนะเลิศ', level: 'ระดับเขตพื้นที่ฯ', isGetReward: false,
        students: [student], teachers: [{ name: 'ครูน้ำฝน' }] }
];

test('a student with awards at several levels is listed under every award', () => {
    const pending = selectPendingRewards(awards());
    const withStudent = pending.filter(item => item.students.some(s => s.name === student.name));
    assert.deepEqual(withStudent.map(item => item.competition),
        ['สวดมนต์ระดับจังหวัด', 'สวดมนต์ระดับชาติ', 'เกียรติบัตรเข้าร่วม', 'แต่งกลอนระดับเขต']);
});

test('the honor PDF prints the student once per pending award, with every teacher', () => {
    const html = buildPendingRewardsPrintHTML(selectPendingRewards(awards()));
    assert.equal((html.match(/สมชาย ใจดี/g) || []).length, 4);
    assert.match(html, /ครูจังหวัด/);
    assert.match(html, /ครูน้ำฝน/);
});

test('awards without students stay in the list', () => {
    const pending = selectPendingRewards(awards());
    assert.ok(pending.some(item => item.competition === 'โรงเรียนสิ่งแวดล้อมศึกษา'));
    assert.match(buildPendingRewardsPrintHTML(pending), /โรงเรียนสิ่งแวดล้อมศึกษา/);
});

test('received awards are left out', () => {
    const names = selectPendingRewards(awards()).map(item => item.competition);
    assert.ok(!names.includes('รับรางวัลไปแล้ว'));
    assert.equal(names.length, 5);
});

test('participation certificates stay in the list and the PDF', () => {
    const pending = selectPendingRewards(awards());
    assert.ok(pending.some(item => item.competition === 'เกียรติบัตรเข้าร่วม'));
    assert.match(buildPendingRewardsPrintHTML(pending), /เกียรติบัตรเข้าร่วม/);
});

test('each pending award points back to its index in the source data', () => {
    const source = awards();
    for (const item of selectPendingRewards(source)) {
        assert.equal(source[item._origIndex].competition, item.competition);
    }
});

test('a search keeps only matching awards, by competition, student or teacher', () => {
    assert.deepEqual(selectPendingRewards(awards(), 'ครูน้ำฝน').map(i => i.competition), ['แต่งกลอนระดับเขต']);
    assert.equal(selectPendingRewards(awards(), 'นายสมชาย').length, 4);
    assert.deepEqual(selectPendingRewards(awards(), 'สิ่งแวดล้อม').map(i => i.competition), ['โรงเรียนสิ่งแวดล้อมศึกษา']);
});

test('selecting does not change the source data', () => {
    const source = awards();
    const before = JSON.stringify(source);
    selectPendingRewards(source, 'สมชาย');
    assert.equal(JSON.stringify(source), before);
});
