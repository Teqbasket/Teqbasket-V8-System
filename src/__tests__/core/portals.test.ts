import { getPortalByHostname, PORTALS } from '../../core/config/portals';

describe('APN Portal Resolution Kernel', () => {
  const rootDomain = 'apnwebworks.ca';

  test('should resolve ROOT identity for primary domain', () => {
    expect(getPortalByHostname('apnwebworks.ca', rootDomain)).toEqual(PORTALS.ROOT);
    expect(getPortalByHostname('www.apnwebworks.ca', rootDomain)).toEqual(PORTALS.ROOT);
  });

  test('should forensicially normalize hostnames (case & ports)', () => {
    expect(getPortalByHostname('ADMIN.apnwebworks.ca:6000', rootDomain)).toEqual(PORTALS.ADMIN);
  });

  test('should resolve administrative subdomains correctly', () => {
    expect(getPortalByHostname('admin.apnwebworks.ca', rootDomain)).toEqual(PORTALS.ADMIN);
    expect(getPortalByHostname('ceo.apnwebworks.ca', rootDomain)).toEqual(PORTALS.CEO);
    expect(getPortalByHostname('cto.apnwebworks.ca', rootDomain)).toEqual(PORTALS.CTO);
  });

  test('should support development subdomains on localhost', () => {
    expect(getPortalByHostname('client.localhost', rootDomain)).toEqual(PORTALS.CLIENT);
    expect(getPortalByHostname('coreteam.localhost:3000', rootDomain)).toEqual(PORTALS.CORETEAM);
  });

  test('should return null for unauthorized or malformed hosts', () => {
    expect(getPortalByHostname('malicious-node.com', rootDomain)).toBeNull();
    expect(getPortalByHostname('unknown.apnwebworks.ca', rootDomain)).toBeNull();
    expect(getPortalByHostname(null, rootDomain)).toBeNull();
  });

  test('should accurately differentiate CFO and COO nodes', () => {
    const cfo = getPortalByHostname('cfo.apnwebworks.ca', rootDomain);
    const coo = getPortalByHostname('coo.apnwebworks.ca', rootDomain);
    
    expect(cfo?.key).toBe('CFO');
    expect(coo?.key).toBe('COO');
    expect(cfo?.targetRoute).not.toBe(coo?.targetRoute);
  });
});
