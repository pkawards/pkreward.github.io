import assert from 'node:assert/strict';
import test from 'node:test';
import { getRankColorClass, getRankWeight, getRoleLabel, normalizeLevel } from '../js/domain/awards.js';

test('bronze medals get the bronze colour, not gold', () => {
    assert.match(getRankColorClass('เหรียญทองแดง'), /orange/);
    assert.match(getRankColorClass('เหรียญทอง'), /yellow/);
    assert.match(getRankColorClass('ชนะเลิศ'), /yellow/);
});

test('runner-up ranks are not coloured as winners', () => {
    assert.doesNotMatch(getRankColorClass('รองชนะเลิศอันดับที่ 1'), /yellow/);
    assert.match(getRankColorClass('รองชนะเลิศอันดับที่ 2'), /orange/);
});

test('the national level filter key does not match international awards', () => {
    assert.equal(normalizeLevel('ระดับนานาชาติ'), 'international');
    assert.equal(normalizeLevel('ระดับชาติ'), 'nation');
    assert.equal(normalizeLevel('ระดับประเทศ'), 'nation');
});

test('roles are shown in Thai', () => {
    assert.equal(getRoleLabel('Admin'), 'ผู้ดูแลระบบ');
    assert.equal(getRoleLabel('Teacher'), 'ครู');
    assert.equal(getRoleLabel('Student'), 'นักเรียน');
    assert.equal(getRoleLabel(undefined), '-');
});

test('bronze medals rank below gold and silver when sorting', () => {
    assert.ok(getRankWeight('เหรียญทองแดง') < getRankWeight('เหรียญเงิน'));
    assert.ok(getRankWeight('เหรียญเงิน') < getRankWeight('เหรียญทอง'));
});
