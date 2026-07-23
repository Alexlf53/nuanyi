import {
  type MiniappSmsLoginRegistration,
  type MiniappSmsLoginResponseDto,
  miniappSmsLoginRegistrationOptions,
} from '../src';

const registration: MiniappSmsLoginRegistration = miniappSmsLoginRegistrationOptions[0];
const response: MiniappSmsLoginResponseDto = {
  token: 'token', surface: 'miniapp', accountId: 'account', userId: 'user',
  mustChangePassword: false, roles: [], permissions: [], registration,
};

void response;
