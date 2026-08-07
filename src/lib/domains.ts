import fs from 'fs';
import path from 'path';

export interface TargetDomain {
  id: string;
  domain: string;
  status: 'active' | 'inactive';
  isDefault?: boolean;
}

const domainsFilePath = path.join(process.cwd(), 'src', 'data', 'domains.json');

const INITIAL_DOMAINS: TargetDomain[] = [
  { id: 'dom-1', domain: 'hutechsolutions.ai', status: 'active', isDefault: true },
  { id: 'dom-2', domain: 'sahajhr.in', status: 'active' },
  { id: 'dom-3', domain: 'company3.com', status: 'active' },
  { id: 'dom-4', domain: 'company1.ai', status: 'active' },
  { id: 'dom-5', domain: 'company2.com', status: 'active' },
];

export function getAllDomains(): TargetDomain[] {
  try {
    if (!fs.existsSync(domainsFilePath)) {
      fs.writeFileSync(domainsFilePath, JSON.stringify(INITIAL_DOMAINS, null, 2), 'utf8');
      return INITIAL_DOMAINS;
    }
    const fileData = fs.readFileSync(domainsFilePath, 'utf8');
    return JSON.parse(fileData) as TargetDomain[];
  } catch (error) {
    return INITIAL_DOMAINS;
  }
}

export function addDomain(domainName: string): TargetDomain | null {
  try {
    const domains = getAllDomains();
    const cleanDomain = domainName.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    
    if (!cleanDomain) return null;
    if (domains.some((d) => d.domain === cleanDomain)) return null;

    const newDom: TargetDomain = {
      id: `dom-${Date.now()}`,
      domain: cleanDomain,
      status: 'active',
    };

    domains.push(newDom);
    fs.writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');
    return newDom;
  } catch (error) {
    console.error('Error adding domain:', error);
    return null;
  }
}

export function deleteDomain(id: string): boolean {
  try {
    const domains = getAllDomains();
    const index = domains.findIndex((d) => d.id === id);
    if (index === -1) return false;
    
    domains.splice(index, 1);
    fs.writeFileSync(domainsFilePath, JSON.stringify(domains, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error deleting domain:', error);
    return false;
  }
}
