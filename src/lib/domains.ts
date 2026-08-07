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
  { id: 'dom-1', domain: 'https://hutechlabs.com/', status: 'active', isDefault: true },
  { id: 'dom-2', domain: 'https://jhumjhumfoods.com/', status: 'active' },
  { id: 'dom-3', domain: 'https://sahajhr.in/', status: 'active' },
  { id: 'dom-4', domain: 'https://koraputcoffees.in/', status: 'active' },
  { id: 'dom-5', domain: 'https://company1.ai/', status: 'active' },
  { id: 'dom-6', domain: 'https://company.com/', status: 'active' },
  { id: 'dom-7', domain: 'https://company2.com/', status: 'active' },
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
    let cleanDomain = domainName.trim();
    if (!cleanDomain.startsWith('http://') && !cleanDomain.startsWith('https://')) {
      cleanDomain = `https://${cleanDomain}`;
    }
    if (!cleanDomain.endsWith('/')) {
      cleanDomain = `${cleanDomain}/`;
    }
    
    if (domains.some((d) => d.domain.toLowerCase() === cleanDomain.toLowerCase())) return null;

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
