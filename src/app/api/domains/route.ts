import { NextResponse } from 'next/server';
import { getAllDomains, addDomain, deleteDomain } from '@/lib/domains';

export async function GET() {
  const domains = getAllDomains();
  return NextResponse.json(domains);
}

export async function POST(request: Request) {
  try {
    const { domain } = await request.json();
    if (!domain) {
      return NextResponse.json({ error: 'Domain name is required' }, { status: 400 });
    }

    const created = addDomain(domain);
    if (!created) {
      return NextResponse.json({ error: 'Domain invalid or already exists' }, { status: 400 });
    }

    return NextResponse.json({
      message: `Domain ${created.domain} added successfully!`,
      domain: created,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add domain' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Domain ID is required' }, { status: 400 });
    }

    const deleted = deleteDomain(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Domain not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Domain deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete domain' }, { status: 500 });
  }
}
