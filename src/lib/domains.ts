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
  { id: 'dom-1', domain: 'hutechlabs.com', status: 'active', isDefault: true },
  { id: 'dom-2', domain: 'jhumjhumfoods.com', status: 'active' },
  { id: 'dom-3', domain: 'sahajhr.in', status: 'active' },
  { id: 'dom-4', domain: 'koraputcoffees.in', status: 'active' },
  { id: 'dom-5', domain: 'company1.ai', status: 'active' },
  { id: 'dom-6', domain: 'company.com', status: 'active' },
  { id: 'dom-7', domain: 'company2.com', status: 'active' },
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

export function normalizeDomainName(rawStr?: string | null): string {
  if (!rawStr) return '';
  let cleaned = rawStr.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\//, '');
  cleaned = cleaned.split('/')[0];
  cleaned = cleaned.split(':')[0];
  if (cleaned.startsWith('www.')) {
    cleaned = cleaned.slice(4);
  }
  return cleaned;
}

export function addDomain(domainName: string): TargetDomain | null {
  try {
    const domains = getAllDomains();
    const cleanDomain = normalizeDomainName(domainName);
    if (!cleanDomain) return null;
    
    if (domains.some((d) => normalizeDomainName(d.domain) === cleanDomain)) return null;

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
