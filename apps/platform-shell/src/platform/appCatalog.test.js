import { WORKSPACE_ROUTES, findActiveNavKey } from './appCatalog';

describe('findActiveNavKey', () => {
  it.each([
    [WORKSPACE_ROUTES.frontDesk, 'frontDesk'],
    [`${WORKSPACE_ROUTES.conversations}`, 'conversations'],
    [`${WORKSPACE_ROUTES.tenants}/abc/edit`, 'tenants'],
    [WORKSPACE_ROUTES.voiceTesting, 'aiAgent'],
    [WORKSPACE_ROUTES.telephony, 'settings'],
    [WORKSPACE_ROUTES.smsTest, 'settings'],
    [WORKSPACE_ROUTES.leads, 'leads'],
    [WORKSPACE_ROUTES.campaigns, 'campaigns'],
    [WORKSPACE_ROUTES.chatbots, 'settings'],
    [`${WORKSPACE_ROUTES.liveChats}/session-1`, 'teamQueue'],
    ['/app/users/partners', 'users'],
  ])('maps %s to %s', (pathname, expected) => {
    expect(findActiveNavKey(pathname)).toBe(expected);
  });

  it('only considers visible items', () => {
    const withoutFrontOffice = (item) => item.key !== 'settings';
    expect(findActiveNavKey(WORKSPACE_ROUTES.chatbots, withoutFrontOffice)).toBe('webChat');
    expect(findActiveNavKey(WORKSPACE_ROUTES.smsTest, withoutFrontOffice)).toBe('textLine');
  });

  it('does not match on a shared prefix that is not a path segment', () => {
    expect(findActiveNavKey('/app/appointment-setter/dashboard-old')).toBeNull();
  });
});
