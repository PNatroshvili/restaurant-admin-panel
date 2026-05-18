'use client';

import { useEffect, useState } from 'react';
import { mailApi } from '@/lib/api';
import PageHeader from '@/components/PageHeader';

const TEMPLATES = [
  {
    name: 'სარეკლამო',
    subject: '🍽️ სპეციალური შეთავაზება თქვენთვის!',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0A0E1A;color:#F9FAFB;border-radius:12px;overflow:hidden">
  <div style="background:#00B67A;padding:32px;text-align:center">
    <h1 style="margin:0;color:#fff;font-size:28px">🍽️ Restaurant App</h1>
    <p style="color:rgba(255,255,255,0.85);margin:8px 0 0">თბილისის საუკეთესო რესტორნები</p>
  </div>
  <div style="padding:32px">
    <h2 style="color:#00B67A;margin-top:0">სპეციალური შეთავაზება!</h2>
    <p style="color:#9CA3AF;line-height:1.7">გამარჯობა! ჩვენ გვაქვს განსაკუთრებული შეთავაზება თქვენთვის. დაჯავშნეთ მაგიდა დღეს და მიიღეთ სპეციალური ფასდაკლება.</p>
    <div style="text-align:center;margin:32px 0">
      <a href="#" style="background:#00B67A;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px">აპლიკაციის გახსნა</a>
    </div>
    <p style="color:#6B7280;font-size:13px;text-align:center;margin-top:32px">თუ არ გსურთ შეტყობინებების მიღება, შეგიძლიათ გაუქმოთ გამოწერა.</p>
  </div>
</div>`,
  },
  {
    name: 'ახალი ფუნქცია',
    subject: '🆕 ახალი ფუნქცია Restaurant App-ში!',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0A0E1A;color:#F9FAFB;border-radius:12px;overflow:hidden">
  <div style="background:#111827;padding:32px;text-align:center;border-bottom:2px solid #1F2937">
    <h1 style="margin:0;color:#00B67A;font-size:28px">🆕 ახალი განახლება!</h1>
  </div>
  <div style="padding:32px">
    <h2 style="color:#F9FAFB;margin-top:0">Restaurant App განახლდა</h2>
    <p style="color:#9CA3AF;line-height:1.7">ჩვენ დავამატეთ ახალი ფუნქციები, რომლებიც კიდევ უფრო გაამარტივებს თქვენი საყვარელი რესტორნის პოვნას და ჯავშნას.</p>
    <div style="background:#1F2937;border-radius:8px;padding:20px;margin:20px 0">
      <p style="margin:0;color:#9CA3AF">✅ ახალი ფუნქცია 1</p>
      <p style="margin:8px 0 0;color:#9CA3AF">✅ ახალი ფუნქცია 2</p>
      <p style="margin:8px 0 0;color:#9CA3AF">✅ ახალი ფუნქცია 3</p>
    </div>
    <div style="text-align:center;margin:32px 0">
      <a href="#" style="background:#00B67A;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold">სცადეთ ახლავე</a>
    </div>
  </div>
</div>`,
  },
  {
    name: 'ხელახლა გააქტიურება',
    subject: '👋 გამოგვიტყდით! გაგიხსნით განსაკუთრებული შეთავაზება',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0A0E1A;color:#F9FAFB;border-radius:12px;overflow:hidden">
  <div style="padding:48px 32px;text-align:center">
    <div style="font-size:64px;margin-bottom:16px">👋</div>
    <h1 style="color:#F9FAFB;margin:0">გამოგვიტყდით!</h1>
    <p style="color:#9CA3AF;margin:16px 0;line-height:1.7">დიდი ხანია გვიკარგეთ! თბილისში ბევრი ახალი რესტორანი გამოჩნდა, რომელიც ნამდვილად მოგეწონებათ.</p>
    <div style="text-align:center;margin:32px 0">
      <a href="#" style="background:#00B67A;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px">რესტორნების ნახვა</a>
    </div>
  </div>
</div>`,
  },
];

export default function MailingPage() {
  const [subject, setSubject] = useState('');
  const [html, setHtml] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [recipients, setRecipients] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [sending, setSending] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'compose' | 'history'>('compose');
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    mailApi.getRecipients().then(r => setRecipients(r.data)).catch(() => {});
    mailApi.getCampaigns().then(r => setCampaigns(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    setSubject(t.subject);
    setHtml(t.html);
  };

  const sendTest = async () => {
    if (!testEmail || !subject || !html) return;
    setTesting(true); setError('');
    try {
      const { data } = await mailApi.test({ subject, html, email: testEmail });
      if (data.ok) setResult({ test: true });
      else setError(data.error || 'შეცდომა');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'შეცდომა');
    } finally { setTesting(false); }
  };

  const sendBulk = async () => {
    if (!subject || !html) { setError('შეავსეთ სათაური და ტექსტი'); return; }
    if (!confirm(`გაიგზავნოს ${recipients?.withEmail || 0} მომხმარებელთან?`)) return;
    setSending(true); setResult(null); setError('');
    try {
      const { data } = await mailApi.send({ subject, html, toAll: true });
      setResult(data);
      mailApi.getCampaigns().then(r => setCampaigns(Array.isArray(r.data) ? r.data : []));
    } catch (e: any) {
      setError(e?.response?.data?.message || 'შეცდომა გაგზავნისას');
    } finally { setSending(false); }
  };

  return (
    <div className="p-8">
      <PageHeader title="Mailing" sub="ელ.ფოსტის კამპანიები" />

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(['compose', 'history'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
              tab === t ? 'bg-primary border-primary text-white' : 'border-border text-secondary hover:text-text'}`}>
            {t === 'compose' ? '✏️ კომპოზიცია' : '📋 ისტორია'}
          </button>
        ))}
      </div>

      {tab === 'compose' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main compose */}
          <div className="lg:col-span-2 space-y-4">

            {/* Templates */}
            <div className="bg-surface border border-border rounded-2xl p-5">
              <h3 className="text-sm font-bold text-text mb-3">შაბლონები</h3>
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map(t => (
                  <button key={t.name} onClick={() => applyTemplate(t)}
                    className="p-3 bg-elevated hover:bg-border rounded-xl text-xs font-semibold text-secondary hover:text-text transition-colors text-left">
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Compose form */}
            <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-text">წერილის შედგენა</h3>

              {error && <div className="bg-error/10 border border-error/30 rounded-xl p-3 text-error text-sm">{error}</div>}
              {result && !result.test && (
                <div className="bg-success/10 border border-success/30 rounded-xl p-3 text-success text-sm font-bold">
                  ✓ გაიგზავნა {result.totalSent} მომხმარებელთან
                  {result.totalFailed > 0 && <span className="text-warning ml-2">({result.totalFailed} ვერ გაიგზავნა)</span>}
                </div>
              )}
              {result?.test && (
                <div className="bg-success/10 border border-success/30 rounded-xl p-3 text-success text-sm font-bold">
                  ✓ სატესტო წერილი გაიგზავნა!
                </div>
              )}

              <div>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">სათაური (Subject)</label>
                <input value={subject} onChange={e => setSubject(e.target.value)}
                  placeholder="მაგ. სპეციალური შეთავაზება!"
                  className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-secondary text-xs font-semibold uppercase tracking-wider">HTML კონტენტი</label>
                  <button onClick={() => setPreview(p => !p)}
                    className="text-primary text-xs font-bold hover:underline">
                    {preview ? 'კოდი' : '👁 Preview'}
                  </button>
                </div>
                {preview ? (
                  <div className="w-full bg-white rounded-xl overflow-hidden" style={{ minHeight: 300 }}>
                    <iframe srcDoc={html} className="w-full" style={{ height: 400, border: 'none' }} title="preview" />
                  </div>
                ) : (
                  <textarea value={html} onChange={e => setHtml(e.target.value)}
                    rows={14} placeholder="<div>...HTML კონტენტი...</div>"
                    className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm font-mono focus:outline-none focus:border-primary transition-colors resize-none" />
                )}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Recipients info */}
            <div className="bg-surface border border-border rounded-2xl p-5">
              <h3 className="text-sm font-bold text-text mb-4">მიმღებები</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-secondary text-sm">სულ მომხმარებელი</span>
                  <span className="text-text font-black text-lg">{recipients?.total ?? '—'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-secondary text-sm">Email-ით</span>
                  <span className="text-primary font-black text-lg">{recipients?.withEmail ?? '—'}</span>
                </div>
                <div className="h-2 bg-elevated rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all"
                    style={{ width: recipients ? `${(recipients.withEmail / recipients.total) * 100}%` : '0%' }} />
                </div>
                <p className="text-muted text-xs">მხოლოდ Email-ის მქონე მომხმარებლებს გაეგზავნება</p>
              </div>
            </div>

            {/* Test send */}
            <div className="bg-surface border border-border rounded-2xl p-5">
              <h3 className="text-sm font-bold text-text mb-3">სატესტო გაგზავნა</h3>
              <input value={testEmail} onChange={e => setTestEmail(e.target.value)}
                placeholder="test@example.com"
                className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors mb-2" />
              <button onClick={sendTest} disabled={testing || !testEmail || !subject || !html}
                className="w-full py-2.5 bg-elevated border border-border text-secondary text-sm font-bold rounded-xl hover:text-text disabled:opacity-50 transition-colors">
                {testing ? '⏳ იგზავნება...' : '🧪 სატესტო გაგზავნა'}
              </button>
            </div>

            {/* Send all */}
            <button onClick={sendBulk} disabled={sending || !subject || !html}
              className="w-full py-4 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-black rounded-2xl transition-colors text-sm shadow-lg shadow-primary/25">
              {sending ? '⏳ იგზავნება...' : `📨 გაგზავნა ${recipients?.withEmail ?? ''} მომხმარებელთან`}
            </button>
          </div>
        </div>
      ) : (
        /* History */
        <div className="space-y-3">
          {campaigns.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-12 text-center text-muted">კამპანია არ არის</div>
          ) : campaigns.map(c => (
            <div key={c.id} className="bg-surface border border-border rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="text-text font-bold truncate">{c.subject}</div>
                  <div className="text-muted text-xs mt-1">
                    {new Date(c.createdAt).toLocaleString('ka-GE')}
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-center">
                    <div className="text-success font-black text-lg">{c.totalSent}</div>
                    <div className="text-muted text-xs">გაიგზავნა</div>
                  </div>
                  {c.totalFailed > 0 && (
                    <div className="text-center">
                      <div className="text-error font-black text-lg">{c.totalFailed}</div>
                      <div className="text-muted text-xs">ვერ გაიგზავნა</div>
                    </div>
                  )}
                  <span className="bg-success/15 text-success text-xs font-bold px-2.5 py-1 rounded-full">{c.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
