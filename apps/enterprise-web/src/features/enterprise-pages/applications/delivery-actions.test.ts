import assert from 'node:assert/strict';
import test from 'node:test';

import { buildInviteInterviewRequestBody } from './delivery-actions';

const baseInvite = {
  interviewTime: '2026-08-01T10:00:00.000Z',
  contactName: '招聘负责人',
  contactMobile: '13800000000',
  remark: '请准时参加',
};

test('线上面试只提交面试链接', () => {
  assert.deepEqual(
    buildInviteInterviewRequestBody({
      ...baseInvite,
      interviewMethod: 'online',
      interviewLink: ' https://meeting.example.com/room ',
      interviewLocation: '不应提交',
    }),
    {
      ...baseInvite,
      interviewMethod: 'online',
      interviewLink: 'https://meeting.example.com/room',
    },
  );
});

test('现场面试只提交面试地点', () => {
  assert.deepEqual(
    buildInviteInterviewRequestBody({
      ...baseInvite,
      interviewMethod: 'onsite',
      interviewLink: '不应提交',
      interviewLocation: ' 杭州市西湖区文三路 1 号 ',
    }),
    {
      ...baseInvite,
      interviewMethod: 'onsite',
      interviewLocation: '杭州市西湖区文三路 1 号',
    },
  );
});

test('电话面试不提交链接或地点', () => {
  assert.deepEqual(
    buildInviteInterviewRequestBody({
      ...baseInvite,
      interviewMethod: 'phone',
      interviewLink: '不应提交',
      interviewLocation: '不应提交',
    }),
    {
      ...baseInvite,
      interviewMethod: 'phone',
    },
  );
});
