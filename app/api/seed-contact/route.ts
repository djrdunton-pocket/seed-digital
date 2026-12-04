import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = esc(body.name);
  const email = esc(body.email);
  const business_name = esc(body.business_name);
  const pkg = esc(body.package);
  const message = esc(body.message).replace(/\n/g, '<br />');
  const isDiscovery = body.package === 'Discovery call';

  try {
    const { error } = await resend.emails.send({
      from: 'Seed Digital <hello@seed-digital.ai>',
      to: 'hello@seed-digital.ai',
      replyTo: body.email,
      subject: `${isDiscovery ? 'Discovery call request' : 'New enquiry'} from ${String(body.name ?? '').slice(0, 80)}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Business:</strong> ${business_name || 'Not provided'}</p>
        <p><strong>Package:</strong> ${pkg || 'Not selected'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <hr />
        <p><a href="mailto:${email}">Reply to ${name}</a></p>
      `,
    });
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Resend error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}