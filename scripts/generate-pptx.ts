import pptxgen from 'pptxgenjs';
import { writeFileSync } from 'fs';

const pptx = new pptxgen();

pptx.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 });
pptx.layout = 'WIDE';

// Color palette
const C = {
  primary: '0C4A6E',
  accent: '0EA5E9',
  dark: '0F172A',
  light: 'F8FAFC',
  muted: '64748B',
  white: 'FFFFFF',
  green: '16A34A',
  red: 'DC2626',
  amber: 'D97706',
  cardBg: 'F1F5F9',
  border: 'CBD5E1',
};

// Helper: standard slide background
function bg(slide: pptxgen.Slide) {
  slide.background = { color: C.light };
}

// Helper: header bar
function header(slide: pptxgen.Slide, title: string, subtitle?: string) {
  slide.addShape('rect', { x: 0, y: 0, w: 13.333, h: 1.0, fill: { color: C.primary } });
  slide.addText(title, { x: 0.5, y: 0.15, w: 10, h: 0.5, fontSize: 24, bold: true, color: C.white, fontFace: 'Arial' });
  if (subtitle) {
    slide.addText(subtitle, { x: 0.5, y: 0.6, w: 10, h: 0.35, fontSize: 12, color: 'B0C4D8', fontFace: 'Arial' });
  }
}

// Helper: footer
function footer(slide: pptxgen.Slide, pageNum: number) {
  slide.addText('FieldOps — Telecom O&M Work Order Management Platform', { x: 0.5, y: 7.1, w: 8, h: 0.3, fontSize: 9, color: C.muted, fontFace: 'Arial' });
  slide.addText(String(pageNum), { x: 12.5, y: 7.1, w: 0.5, h: 0.3, fontSize: 9, color: C.muted, align: 'right', fontFace: 'Arial' });
}

// Helper: card
function card(slide: pptxgen.Slide, x: number, y: number, w: number, h: number, title: string, body: string, accentColor?: string) {
  slide.addShape('roundRect', { x, y, w, h, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.08 });
  slide.addShape('rect', { x, y, w: 0.06, h, fill: { color: accentColor || C.accent } });
  slide.addText(title, { x: x + 0.2, y: y + 0.12, w: w - 0.3, h: 0.35, fontSize: 13, bold: true, color: C.dark, fontFace: 'Arial' });
  slide.addText(body, { x: x + 0.2, y: y + 0.5, w: w - 0.3, h: h - 0.6, fontSize: 10, color: C.muted, fontFace: 'Arial', valign: 'top', lineSpacingMultiple: 1.3 });
}

let page = 1;

// ==========================================
// SLIDE 1: TITLE
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: C.dark };
  slide.addShape('rect', { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.dark } });
  slide.addShape('rect', { x: 0, y: 5.8, w: 13.333, h: 1.7, fill: { color: C.primary } });

  slide.addShape('roundRect', { x: 5.67, y: 1.0, w: 2, h: 2, fill: { color: C.accent }, rectRadius: 0.3 });
  slide.addText('FO', { x: 5.67, y: 1.0, w: 2, h: 2, fontSize: 48, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addText('FieldOps', { x: 0.5, y: 3.3, w: 12.33, h: 0.7, fontSize: 40, bold: true, color: C.white, align: 'center', fontFace: 'Arial' });
  slide.addText('Telecom O&M Work Order Management Platform', { x: 0.5, y: 4.05, w: 12.33, h: 0.5, fontSize: 20, color: C.accent, align: 'center', fontFace: 'Arial' });

  slide.addText('Enterprise Field Operations & Maintenance', { x: 0.5, y: 6.0, w: 12.33, h: 0.4, fontSize: 14, color: C.white, align: 'center', fontFace: 'Arial' });
  slide.addText('Presentation & Tutorial Guide', { x: 0.5, y: 6.5, w: 12.33, h: 0.4, fontSize: 12, color: 'B0C4D8', align: 'center', fontFace: 'Arial' });
}

// ==========================================
// SLIDE 2: AGENDA
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Agenda', 'What we will cover today');
  footer(slide, page++);

  const items = [
    ['1', 'Platform Overview', 'What is FieldOps and who uses it'],
    ['2', 'System Architecture', 'Technology stack and database design'],
    ['3', 'User Roles & Permissions', 'Five roles and their capabilities'],
    ['4', 'Core Workflow', 'From alarm to closure — the complete journey'],
    ['5', 'Feature Walkthrough', 'Dashboards, work orders, NOC console, maps'],
    ['6', 'Technician Mobile Experience', 'Field operations on smartphone'],
    ['7', 'Administration & Reporting', 'SLA, notifications, audit, analytics'],
    ['8', 'Tutorial: Getting Started', 'Step-by-step guide to using the platform'],
  ];

  items.forEach((item, i) => {
    const y = 1.3 + i * 0.7;
    slide.addShape('roundRect', { x: 1.0, y, w: 11.33, h: 0.6, fill: { color: C.cardBg }, rectRadius: 0.06, line: { color: C.border, width: 1 } });
    slide.addShape('circle', { x: 1.15, y: y + 0.1, w: 0.4, h: 0.4, fill: { color: C.primary } });
    slide.addText(item[0], { x: 1.15, y: y + 0.1, w: 0.4, h: 0.4, fontSize: 14, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    slide.addText(item[1], { x: 1.7, y, w: 4, h: 0.6, fontSize: 14, bold: true, color: C.dark, valign: 'middle', fontFace: 'Arial' });
    slide.addText(item[2], { x: 5.8, y, w: 6, h: 0.6, fontSize: 11, color: C.muted, valign: 'middle', fontFace: 'Arial' });
  });
}

// ==========================================
// SLIDE 3: PLATFORM OVERVIEW
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Platform Overview', 'A complete Telecom Field Service Management system');
  footer(slide, page++);

  slide.addText('FieldOps is a production-ready, mobile-first web application for On-Site Operations & Maintenance (O&M) and NOC Work Order Management.', { x: 0.5, y: 1.2, w: 12.33, h: 0.5, fontSize: 13, color: C.dark, fontFace: 'Arial' });

  card(slide, 0.5, 1.9, 3.8, 1.5, 'NOC Operations', 'Monitor incidents and alarms in real-time. Create and dispatch work orders with SLA tracking. Live operations console with critical incident monitoring.', C.red);
  card(slide, 4.75, 1.9, 3.8, 1.5, 'Field Operations', 'Technicians receive assignments on mobile. Navigate, diagnose, repair, document, and close — all from a smartphone with sticky action buttons.', C.accent);
  card(slide, 9.0, 1.9, 3.8, 1.5, 'Registration', 'Front office registers customers, sites, assets, contacts, and alert recipients. Full asset inventory with equipment tracking.', C.green);

  card(slide, 0.5, 3.6, 3.8, 1.5, 'SLA Management', 'Configurable SLA policies per priority. Automatic countdown timers. Normal, At Risk, and Breached status tracking with MTTR calculation.', C.amber);
  card(slide, 4.75, 3.6, 3.8, 1.5, 'Notifications', 'Configurable notification engine with in-app, email, SMS, and WhatsApp-ready channels. Template management and per-user preferences.', C.primary);
  card(slide, 9.0, 3.6, 3.8, 1.5, 'Reporting & Audit', 'MTTR, SLA compliance, trends, and breakdowns. Full audit trail of every important action. PDF-ready technical intervention reports.', C.muted);

  slide.addText('The platform handles the complete workflow: Alarm → Registration → Work Order → Assignment → Dispatch → Diagnosis → Repair → Testing → Customer Validation → Closure → KPI Reporting', { x: 0.5, y: 5.4, w: 12.33, h: 0.8, fontSize: 11, italic: true, color: C.primary, align: 'center', fontFace: 'Arial', lineSpacingMultiple: 1.4 });
}

// ==========================================
// SLIDE 4: SYSTEM ARCHITECTURE
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'System Architecture', 'Technology stack and design principles');
  footer(slide, page++);

  // Frontend
  slide.addShape('roundRect', { x: 0.5, y: 1.3, w: 3.8, h: 2.5, fill: { color: C.white }, line: { color: C.accent, width: 2 }, rectRadius: 0.08 });
  slide.addText('FRONTEND', { x: 0.5, y: 1.4, w: 3.8, h: 0.4, fontSize: 13, bold: true, color: C.accent, align: 'center', fontFace: 'Arial' });
  const frontend = ['Next.js 13 (React 18)', 'TypeScript', 'Tailwind CSS', 'shadcn/ui components', 'Recharts for analytics', 'Lucide React icons', 'Mobile-first responsive', 'PWA-ready architecture'];
  frontend.forEach((item, i) => {
    slide.addText(`• ${item}`, { x: 0.7, y: 1.85 + i * 0.23, w: 3.4, h: 0.25, fontSize: 10, color: C.dark, fontFace: 'Arial' });
  });

  // Backend
  slide.addShape('roundRect', { x: 4.75, y: 1.3, w: 3.8, h: 2.5, fill: { color: C.white }, line: { color: C.green, width: 2 }, rectRadius: 0.08 });
  slide.addText('BACKEND', { x: 4.75, y: 1.4, w: 3.8, h: 0.4, fontSize: 13, bold: true, color: C.green, align: 'center', fontFace: 'Arial' });
  const backend = ['Supabase (PostgreSQL)', 'Row Level Security (RLS)', 'Real-time subscriptions', 'Edge Functions (Deno)', 'Supabase Auth', 'Storage for attachments', '34 database tables', 'UUID primary keys'];
  backend.forEach((item, i) => {
    slide.addText(`• ${item}`, { x: 4.95, y: 1.85 + i * 0.23, w: 3.4, h: 0.25, fontSize: 10, color: C.dark, fontFace: 'Arial' });
  });

  // Data
  slide.addShape('roundRect', { x: 9.0, y: 1.3, w: 3.8, h: 2.5, fill: { color: C.white }, line: { color: C.amber, width: 2 }, rectRadius: 0.08 });
  slide.addText('DATA & INTEGRATION', { x: 9.0, y: 1.4, w: 3.8, h: 0.4, fontSize: 13, bold: true, color: C.amber, align: 'center', fontFace: 'Arial' });
  const data = ['Normalized PostgreSQL', 'Foreign keys + indexes', 'Audit logging', 'GPS tracking', 'Object storage (photos)', 'Notification templates', 'OSS/BSS ready', 'SMS/WhatsApp ready'];
  data.forEach((item, i) => {
    slide.addText(`• ${item}`, { x: 9.2, y: 1.85 + i * 0.23, w: 3.4, h: 0.25, fontSize: 10, color: C.dark, fontFace: 'Arial' });
  });

  // Architecture diagram
  slide.addShape('roundRect', { x: 1.5, y: 4.2, w: 2.5, h: 0.6, fill: { color: C.accent }, rectRadius: 0.06 });
  slide.addText('Web/Mobile Client', { x: 1.5, y: 4.2, w: 2.5, h: 0.6, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addShape('rightArrow', { x: 4.1, y: 4.35, w: 1.0, h: 0.3, fill: { color: C.muted } });

  slide.addShape('roundRect', { x: 5.3, y: 4.2, w: 2.5, h: 0.6, fill: { color: C.primary }, rectRadius: 0.06 });
  slide.addText('Supabase API', { x: 5.3, y: 4.2, w: 2.5, h: 0.6, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addShape('rightArrow', { x: 7.9, y: 4.35, w: 1.0, h: 0.3, fill: { color: C.muted } });

  slide.addShape('roundRect', { x: 9.1, y: 4.2, w: 2.5, h: 0.6, fill: { color: C.green }, rectRadius: 0.06 });
  slide.addText('PostgreSQL + RLS', { x: 9.1, y: 4.2, w: 2.5, h: 0.6, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addText('Design Principles: Modular architecture for external NOC/OSS/BSS/SMS/WhatsApp/GIS integration. Offline-first capability for field operations. Automatic synchronization when connectivity returns.', { x: 0.5, y: 5.2, w: 12.33, h: 0.8, fontSize: 10, italic: true, color: C.muted, align: 'center', fontFace: 'Arial', lineSpacingMultiple: 1.4 });
}

// ==========================================
// SLIDE 5: USER ROLES
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'User Roles & Permissions', 'Five roles with distinct capabilities');
  footer(slide, page++);

  const roles = [
    { name: 'Super Admin', color: C.red, perms: ['Full system access', 'Manage users & roles', 'Configure SLA & notifications', 'View all dashboards', 'Audit logs', 'System configuration'] },
    { name: 'O&M Manager', color: C.amber, perms: ['View all operations', 'Assign/reassign work orders', 'Approve closures', 'Monitor SLA performance', 'View reports & KPIs', 'Manage operational teams'] },
    { name: 'NOC Operator', color: C.accent, perms: ['Monitor incidents & alarms', 'Create & dispatch work orders', 'Link alarms to sites/assets', 'Monitor technician status', 'Send notifications', 'Escalate & close incidents'] },
    { name: 'Front Office', color: C.green, perms: ['Register customers & sites', 'Register assets & contacts', 'Manage alert recipients', 'Register customer requests', 'Search & update records'] },
    { name: 'Technician', color: C.primary, perms: ['Receive assigned work orders', 'Acknowledge & navigate', 'Record activities & diagnosis', 'Upload photos & documents', 'Complete checklists', 'Obtain customer validation'] },
  ];

  roles.forEach((role, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.5 + col * 4.28;
    const y = 1.3 + row * 2.9;

    slide.addShape('roundRect', { x, y, w: 4.0, h: 2.7, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.08 });
    slide.addShape('rect', { x, y, w: 4.0, h: 0.5, fill: { color: role.color } });
    slide.addText(role.name, { x: x + 0.15, y, w: 3.7, h: 0.5, fontSize: 13, bold: true, color: C.white, valign: 'middle', fontFace: 'Arial' });

    role.perms.forEach((perm, j) => {
      slide.addText(`• ${perm}`, { x: x + 0.2, y: y + 0.6 + j * 0.34, w: 3.6, h: 0.3, fontSize: 10, color: C.dark, fontFace: 'Arial' });
    });
  });

  // Fifth role centered
  const x5 = 0.5 + 2 * 4.28;
  slide.addShape('roundRect', { x: x5, y: 1.3 + 1 * 2.9, w: 4.0, h: 2.7, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.08 });
  slide.addShape('rect', { x: x5, y: 1.3 + 1 * 2.9, w: 4.0, h: 0.5, fill: { color: roles[4].color } });
  slide.addText(roles[4].name, { x: x5 + 0.15, y: 1.3 + 1 * 2.9, w: 3.7, h: 0.5, fontSize: 13, bold: true, color: C.white, valign: 'middle', fontFace: 'Arial' });
  roles[4].perms.forEach((perm, j) => {
    slide.addText(`• ${perm}`, { x: x5 + 0.2, y: 1.3 + 1 * 2.9 + 0.6 + j * 0.34, w: 3.6, h: 0.3, fontSize: 10, color: C.dark, fontFace: 'Arial' });
  });
}

// ==========================================
// SLIDE 6: CORE WORKFLOW
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Core Workflow', 'From alarm to closure — the complete 18-state journey');
  footer(slide, page++);

  const states = [
    { label: 'NEW', color: C.muted },
    { label: 'TRIAGED', color: '3B82F6' },
    { label: 'ASSIGNED', color: '6366F1' },
    { label: 'DISPATCHED', color: '06B6D4' },
    { label: 'ACKNOWLEDGED', color: '14B8A6' },
    { label: 'TRAVELING', color: '0EA5E9' },
    { label: 'ARRIVED', color: C.green },
    { label: 'DIAGNOSING', color: C.amber },
    { label: 'WORK IN PROGRESS', color: 'F97316' },
    { label: 'TESTING', color: '8B5CF6' },
    { label: 'COMPLETED', color: '059669' },
    { label: 'VALIDATED', color: C.green },
    { label: 'CLOSED', color: C.dark },
  ];

  // Draw flow as two rows
  const half = Math.ceil(states.length / 2);
  states.slice(0, half).forEach((s, i) => {
    const x = 0.5 + i * 1.85;
    slide.addShape('roundRect', { x, y: 1.4, w: 1.7, h: 0.6, fill: { color: s.color }, rectRadius: 0.06 });
    slide.addText(s.label, { x, y: 1.4, w: 1.7, h: 0.6, fontSize: 9, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    if (i < half - 1) {
      slide.addShape('rightArrow', { x: x + 1.72, y: 1.55, w: 0.12, h: 0.3, fill: { color: C.muted } });
    }
  });

  // Arrow down
  slide.addShape('downArrow', { x: 0.5 + (half - 1) * 1.85 + 0.7, y: 2.1, w: 0.3, h: 0.4, fill: { color: C.muted } });

  states.slice(half).reverse().forEach((s, i) => {
    const x = 0.5 + (half - 1 - i) * 1.85;
    slide.addShape('roundRect', { x, y: 2.6, w: 1.7, h: 0.6, fill: { color: s.color }, rectRadius: 0.06 });
    slide.addText(s.label, { x, y: 2.6, w: 1.7, h: 0.6, fontSize: 9, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    if (i < states.length - half - 1) {
      slide.addShape('leftArrow', { x: x - 0.12, y: 2.75, w: 0.12, h: 0.3, fill: { color: C.muted } });
    }
  });

  // Key steps
  slide.addText('Key Steps in the Workflow:', { x: 0.5, y: 3.5, w: 12, h: 0.35, fontSize: 13, bold: true, color: C.dark, fontFace: 'Arial' });

  const steps = [
    ['1. Alarm Received', 'NOC detects a critical alarm or receives a customer request'],
    ['2. Work Order Created', 'System generates WO number, starts SLA timer, notifies recipients'],
    ['3. Technician Assigned', 'Supervisor assigns technician, technician receives mobile notification'],
    ['4. Field Execution', 'Technician acknowledges, travels, arrives, diagnoses, repairs, tests'],
    ['5. Documentation', 'Activities, root cause, parts, photos, checklists recorded on mobile'],
    ['6. Customer Validation', 'Site representative accepts or rejects the intervention'],
    ['7. Closure & KPIs', 'NOC validates, system calculates MTTR/SLA, generates intervention report'],
  ];

  steps.forEach((step, i) => {
    const y = 3.9 + i * 0.43;
    slide.addShape('roundRect', { x: 0.5, y, w: 12.33, h: 0.38, fill: { color: C.cardBg }, rectRadius: 0.04 });
    slide.addText(step[0], { x: 0.7, y, w: 3.5, h: 0.38, fontSize: 11, bold: true, color: C.primary, valign: 'middle', fontFace: 'Arial' });
    slide.addText(step[1], { x: 4.3, y, w: 8.3, h: 0.38, fontSize: 10, color: C.muted, valign: 'middle', fontFace: 'Arial' });
  });
}

// ==========================================
// SLIDE 7: DASHBOARD FEATURE
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Feature: Operations Dashboard', 'Real-time KPI monitoring with charts');
  footer(slide, page++);

  // KPI cards mockup
  const kpis = [
    { label: 'Total Open', value: '24', color: C.accent },
    { label: 'Critical (P1)', value: '3', color: C.red },
    { label: 'SLA At Risk', value: '5', color: C.amber },
    { label: 'SLA Breached', value: '2', color: C.red },
    { label: 'Completed Today', value: '12', color: C.green },
    { label: 'Avg MTTR', value: '1h 40m', color: C.primary },
  ];

  kpis.forEach((kpi, i) => {
    const x = 0.5 + i * 2.1;
    slide.addShape('roundRect', { x, y: 1.3, w: 1.95, h: 1.1, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
    slide.addShape('circle', { x: x + 0.1, y: 1.4, w: 0.35, h: 0.35, fill: { color: kpi.color } });
    slide.addText(kpi.value, { x, y: 1.75, w: 1.95, h: 0.4, fontSize: 22, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
    slide.addText(kpi.label, { x, y: 2.15, w: 1.95, h: 0.2, fontSize: 9, color: C.muted, align: 'center', fontFace: 'Arial' });
  });

  // Chart placeholder
  slide.addShape('roundRect', { x: 0.5, y: 2.6, w: 6.0, h: 2.8, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Work Orders by Status', { x: 0.7, y: 2.7, w: 5.5, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
  // Mock bar chart
  const barData = [3, 5, 2, 4, 6, 3, 1];
  barData.forEach((val, i) => {
    const barH = (val / 6) * 1.8;
    slide.addShape('rect', { x: 0.9 + i * 0.78, y: 5.1 - barH, w: 0.5, h: barH, fill: { color: C.accent } });
    slide.addText(String(val), { x: 0.9 + i * 0.78, y: 5.1 - barH - 0.25, w: 0.5, h: 0.2, fontSize: 8, color: C.muted, align: 'center', fontFace: 'Arial' });
  });

  slide.addShape('roundRect', { x: 6.8, y: 2.6, w: 6.0, h: 2.8, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Work Orders by Priority', { x: 7.0, y: 2.7, w: 5.5, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
  const prioData = [
    { label: 'P1', val: 3, color: C.red },
    { label: 'P2', val: 5, color: 'F97316' },
    { label: 'P3', val: 8, color: 'EAB308' },
    { label: 'P4', val: 4, color: C.green },
  ];
  prioData.forEach((p, i) => {
    const barH = (p.val / 8) * 1.8;
    slide.addShape('rect', { x: 7.2 + i * 1.4, y: 5.1 - barH, w: 0.8, h: barH, fill: { color: p.color } });
    slide.addText(p.label, { x: 7.2 + i * 1.4, y: 5.15, w: 0.8, h: 0.2, fontSize: 9, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
  });

  slide.addText('Features: Date filters (Today, 7 days, 30 days, custom). Filters by customer, region, site, technician, priority, status, work type, root cause. Recent work orders list with quick navigation.', { x: 0.5, y: 5.6, w: 12.33, h: 0.8, fontSize: 10, italic: true, color: C.muted, align: 'center', fontFace: 'Arial', lineSpacingMultiple: 1.4 });
}

// ==========================================
// SLIDE 8: WORK ORDER DETAIL
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Feature: Work Order Detail', 'Complete view with timeline, tabs, and SLA tracking');
  footer(slide, page++);

  // Left panel
  slide.addShape('roundRect', { x: 0.5, y: 1.3, w: 4.0, h: 5.5, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Work Order Info', { x: 0.7, y: 1.4, w: 3.6, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });

  const infoItems = [
    ['WO Number', 'WO-20260815-0001'],
    ['Priority', 'P1 — Critical'],
    ['Customer', 'Gulf Telecom'],
    ['Site', 'Burj Tower BTS'],
    ['Asset', 'Ericsson RRU 4490'],
    ['Work Type', 'Corrective'],
    ['Status', 'WORK_IN_PROGRESS'],
    ['SLA Status', 'At Risk'],
    ['SLA Remaining', '0h 45m'],
    ['Technician', 'Assigned'],
    ['Created', 'Aug 15, 2026'],
  ];
  infoItems.forEach((item, i) => {
    slide.addText(item[0], { x: 0.7, y: 1.8 + i * 0.42, w: 1.6, h: 0.35, fontSize: 9, color: C.muted, fontFace: 'Arial' });
    slide.addText(item[1], { x: 2.3, y: 1.8 + i * 0.42, w: 2.0, h: 0.35, fontSize: 10, bold: true, color: C.dark, fontFace: 'Arial' });
  });

  // Center: tabs
  slide.addShape('roundRect', { x: 4.75, y: 1.3, w: 5.0, h: 5.5, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  const tabs = ['Timeline', 'Activities', 'Comments', 'Parts', 'Attachments', 'Root Cause', 'Validation'];
  tabs.forEach((tab, i) => {
    const x = 4.85 + i * 0.69;
    const isActive = i === 0;
    slide.addShape('roundRect', { x, y: 1.4, w: 0.64, h: 0.35, fill: { color: isActive ? C.primary : C.cardBg }, rectRadius: 0.03 });
    slide.addText(tab, { x, y: 1.4, w: 0.64, h: 0.35, fontSize: 6, bold: isActive, color: isActive ? C.white : C.muted, align: 'center', valign: 'middle', fontFace: 'Arial', rotate: -90 });
  });

  // Timeline mockup
  const timeline = [
    { time: '14:00', event: 'Work Order Created', color: C.muted },
    { time: '14:05', event: 'Status: ASSIGNED', color: '6366F1' },
    { time: '14:10', event: 'Technician Acknowledged', color: '14B8A6' },
    { time: '14:20', event: 'Travel Started', color: '0EA5E9' },
    { time: '14:45', event: 'Arrived on Site', color: C.green },
    { time: '14:50', event: 'Diagnosis Started', color: C.amber },
    { time: '15:00', event: 'Work in Progress', color: 'F97316' },
  ];
  timeline.forEach((t, i) => {
    const y = 2.0 + i * 0.6;
    slide.addShape('circle', { x: 5.0, y: y + 0.05, w: 0.2, h: 0.2, fill: { color: t.color } });
    if (i < timeline.length - 1) slide.addShape('rect', { x: 5.08, y: y + 0.25, w: 0.04, h: 0.4, fill: { color: C.border } });
    slide.addText(t.time, { x: 5.3, y, w: 0.8, h: 0.3, fontSize: 8, color: C.muted, fontFace: 'Arial' });
    slide.addText(t.event, { x: 6.1, y, w: 3.5, h: 0.3, fontSize: 9, bold: true, color: C.dark, fontFace: 'Arial' });
  });

  // Right: SLA panel
  slide.addShape('roundRect', { x: 10.0, y: 1.3, w: 2.83, h: 2.5, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('SLA Status', { x: 10.2, y: 1.4, w: 2.4, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
  const slaItems = [
    ['SLA Status', 'At Risk', C.amber],
    ['Time Remaining', '0h 45m', C.dark],
    ['Response Time', '10 min', C.dark],
    ['Travel Time', '25 min', C.dark],
    ['Repair Time', '—', C.muted],
  ];
  slaItems.forEach((item, i) => {
    slide.addText(item[0], { x: 10.2, y: 1.8 + i * 0.35, w: 1.3, h: 0.3, fontSize: 9, color: C.muted, fontFace: 'Arial' });
    slide.addText(item[1], { x: 11.5, y: 1.8 + i * 0.35, w: 1.2, h: 0.3, fontSize: 10, bold: true, color: item[2] as string, align: 'right', fontFace: 'Arial' });
  });

  // Right: Contacts
  slide.addShape('roundRect', { x: 10.0, y: 4.0, w: 2.83, h: 2.8, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Contacts & Actions', { x: 10.2, y: 4.1, w: 2.4, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
  const contacts = ['Navigate to Site', 'Call Site Contact', 'Call Supervisor', 'Call NOC', 'Update Status', 'Add Comment'];
  contacts.forEach((c, i) => {
    slide.addShape('roundRect', { x: 10.2, y: 4.5 + i * 0.36, w: 2.4, h: 0.3, fill: { color: C.cardBg }, rectRadius: 0.03 });
    slide.addText(c, { x: 10.3, y: 4.5 + i * 0.36, w: 2.2, h: 0.3, fontSize: 9, color: C.primary, valign: 'middle', fontFace: 'Arial' });
  });
}

// ==========================================
// SLIDE 9: NOC CONSOLE
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Feature: NOC Operations Console', 'Real-time incident monitoring and dispatch');
  footer(slide, page++);

  slide.addText('The NOC console provides a live, real-time view of all active incidents and work orders with automatic updates via Supabase Realtime.', { x: 0.5, y: 1.2, w: 12.33, h: 0.5, fontSize: 12, color: C.dark, fontFace: 'Arial' });

  // KPI cards
  const nocKpis = [
    { label: 'Critical (P1)', value: '3', color: C.red },
    { label: 'Unassigned', value: '5', color: C.amber },
    { label: 'SLA Breached', value: '2', color: C.red },
    { label: 'SLA At Risk', value: '5', color: C.amber },
    { label: 'In Progress', value: '8', color: C.accent },
    { label: 'Total Open', value: '24', color: C.primary },
  ];
  nocKpis.forEach((kpi, i) => {
    const x = 0.5 + i * 2.1;
    slide.addShape('roundRect', { x, y: 1.8, w: 1.95, h: 1.0, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
    slide.addShape('circle', { x: x + 0.1, y: 1.9, w: 0.3, h: 0.3, fill: { color: kpi.color } });
    slide.addText(kpi.value, { x, y: 2.2, w: 1.95, h: 0.35, fontSize: 20, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
    slide.addText(kpi.label, { x, y: 2.55, w: 1.95, h: 0.2, fontSize: 9, color: C.muted, align: 'center', fontFace: 'Arial' });
  });

  // Active WO list
  slide.addShape('roundRect', { x: 0.5, y: 3.1, w: 12.33, h: 3.7, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Active Work Orders (Live Feed)', { x: 0.7, y: 3.2, w: 6, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
  slide.addShape('roundRect', { x: 11.0, y: 3.2, w: 1.6, h: 0.3, fill: { color: C.green }, rectRadius: 0.03 });
  slide.addText('LIVE', { x: 11.0, y: 3.2, w: 1.6, h: 0.3, fontSize: 8, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  const woList = [
    ['P1', 'WO-20260815-0001', 'Gulf Telecom / Burj Tower BTS', 'WORK_IN_PROGRESS', 'At Risk', '0h 45m', 'Tech assigned'],
    ['P1', 'WO-20260815-0002', 'Desert Mobile / AD Corniche Site', 'ACKNOWLEDGED', 'Normal', '1h 30m', 'Tech assigned'],
    ['P2', 'WO-20260815-0003', 'Coastal Networks / Sharjah Port Hub', 'ASSIGNED', 'At Risk', '0h 15m', 'Unassigned'],
    ['P2', 'WO-20260814-0005', 'Gulf Telecom / Marina Hub', 'TRAVELING', 'Normal', '2h 10m', 'Tech assigned'],
    ['P3', 'WO-20260814-0008', 'Emirates Fiber / Silicon Oasis', 'ARRIVED_ON_SITE', 'Normal', '5h 30m', 'Tech assigned'],
    ['P1', 'WO-20260814-0010', 'Gulf Telecom / Deira Exchange', 'DIAGNOSING', 'Breached', 'Breached', 'Tech assigned'],
  ];

  // Header
  const cols = ['Pri', 'WO Number', 'Customer / Site', 'Status', 'SLA', 'SLA Time', 'Technician'];
  const colX = [0.7, 1.3, 3.0, 7.0, 8.8, 9.8, 11.0];
  const colW = [0.5, 1.6, 3.8, 1.6, 0.9, 1.0, 1.5];
  cols.forEach((col, i) => {
    slide.addText(col, { x: colX[i], y: 3.6, w: colW[i], h: 0.3, fontSize: 8, bold: true, color: C.muted, fontFace: 'Arial' });
  });

  woList.forEach((wo, i) => {
    const y = 3.95 + i * 0.45;
    slide.addShape('roundRect', { x: 0.6, y, w: 12.13, h: 0.4, fill: { color: i % 2 === 0 ? C.cardBg : C.white }, rectRadius: 0.02 });
    const priColor = wo[0] === 'P1' ? C.red : wo[0] === 'P2' ? 'F97316' : 'EAB308';
    slide.addShape('roundRect', { x: colX[0], y: y + 0.05, w: 0.4, h: 0.3, fill: { color: priColor }, rectRadius: 0.03 });
    slide.addText(wo[0], { x: colX[0], y: y + 0.05, w: 0.4, h: 0.3, fontSize: 8, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    wo.slice(1).forEach((val, j) => {
      const slaColor = j === 3 && val === 'Breached' ? C.red : j === 3 && val === 'At Risk' ? C.amber : C.dark;
      slide.addText(val, { x: colX[j + 1], y, w: colW[j + 1], h: 0.4, fontSize: 8, color: slaColor, valign: 'middle', fontFace: 'Arial' });
    });
  });
}

// ==========================================
// SLIDE 10: TECHNICIAN MOBILE
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Feature: Technician Mobile Experience', 'Optimized for smartphones with sticky action buttons');
  footer(slide, page++);

  // Phone mockup 1: Today screen
  slide.addShape('roundRect', { x: 0.8, y: 1.3, w: 3.5, h: 5.5, fill: { color: C.dark }, rectRadius: 0.2 });
  slide.addShape('rect', { x: 1.1, y: 1.5, w: 2.9, h: 5.1, fill: { color: C.light } });
  slide.addText('TODAY', { x: 1.1, y: 1.6, w: 2.9, h: 0.3, fontSize: 10, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });

  const todayCards = [
    { label: 'Assigned to me', val: '4', color: C.accent },
    { label: 'Critical', val: '1', color: C.red },
    { label: 'Due today', val: '3', color: C.amber },
    { label: 'SLA at risk', val: '2', color: C.amber },
    { label: 'In progress', val: '1', color: 'F97316' },
    { label: 'Completed', val: '5', color: C.green },
  ];
  todayCards.forEach((c, i) => {
    const y = 2.0 + i * 0.72;
    slide.addShape('roundRect', { x: 1.25, y, w: 2.6, h: 0.6, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.04 });
    slide.addShape('circle', { x: 1.35, y: y + 0.12, w: 0.35, h: 0.35, fill: { color: c.color } });
    slide.addText(String(c.val), { x: 1.35, y: y + 0.12, w: 0.35, h: 0.35, fontSize: 12, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    slide.addText(c.label, { x: 1.8, y, w: 1.9, h: 0.6, fontSize: 9, color: C.dark, valign: 'middle', fontFace: 'Arial' });
  });

  // Bottom nav
  const navItems = ['Home', 'WOs', 'Map', 'Bell', 'More'];
  navItems.forEach((n, i) => {
    slide.addText(n, { x: 1.1 + i * 0.58, y: 6.3, w: 0.58, h: 0.3, fontSize: 6, color: C.muted, align: 'center', fontFace: 'Arial' });
  });

  // Phone mockup 2: WO detail with sticky buttons
  slide.addShape('roundRect', { x: 4.9, y: 1.3, w: 3.5, h: 5.5, fill: { color: C.dark }, rectRadius: 0.2 });
  slide.addShape('rect', { x: 5.2, y: 1.5, w: 2.9, h: 5.1, fill: { color: C.light } });
  slide.addText('WO-20260815-0001', { x: 5.2, y: 1.6, w: 2.9, h: 0.25, fontSize: 9, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });

  const woFields = [
    ['Priority', 'P1 — Critical'],
    ['Customer', 'Gulf Telecom'],
    ['Site', 'Burj Tower BTS'],
    ['Problem', 'Radio equipment failure'],
    ['SLA', '0h 45m remaining'],
    ['Status', 'ACKNOWLEDGED'],
  ];
  woFields.forEach((f, i) => {
    slide.addText(f[0], { x: 5.35, y: 2.0 + i * 0.4, w: 1.0, h: 0.3, fontSize: 7, color: C.muted, fontFace: 'Arial' });
    slide.addText(f[1], { x: 6.35, y: 2.0 + i * 0.4, w: 1.7, h: 0.3, fontSize: 8, bold: true, color: C.dark, fontFace: 'Arial' });
  });

  // Sticky action buttons
  slide.addShape('roundRect', { x: 5.35, y: 4.8, w: 2.6, h: 0.5, fill: { color: C.green }, rectRadius: 0.06 });
  slide.addText('START TRAVEL', { x: 5.35, y: 4.8, w: 2.6, h: 0.5, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addShape('roundRect', { x: 5.35, y: 5.4, w: 1.25, h: 0.4, fill: { color: C.accent }, rectRadius: 0.04 });
  slide.addText('Navigate', { x: 5.35, y: 5.4, w: 1.25, h: 0.4, fontSize: 7, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
  slide.addShape('roundRect', { x: 6.7, y: 5.4, w: 1.25, h: 0.4, fill: { color: C.primary }, rectRadius: 0.04 });
  slide.addText('Call Site', { x: 6.7, y: 5.4, w: 1.25, h: 0.4, fontSize: 7, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  // Phone mockup 3: Checklist
  slide.addShape('roundRect', { x: 9.0, y: 1.3, w: 3.5, h: 5.5, fill: { color: C.dark }, rectRadius: 0.2 });
  slide.addShape('rect', { x: 9.3, y: 1.5, w: 2.9, h: 5.1, fill: { color: C.light } });
  slide.addText('Checklist', { x: 9.3, y: 1.6, w: 2.9, h: 0.25, fontSize: 10, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });

  const checklist = [
    { item: 'Safety inspection', done: true },
    { item: 'Site access verified', done: true },
    { item: 'Equipment inspected', done: true },
    { item: 'Power checked', done: true },
    { item: 'Cabling checked', done: false },
    { item: 'Alarms checked', done: false },
    { item: 'Configuration checked', done: false },
    { item: 'Service restored', done: false },
    { item: 'Test completed', done: false },
    { item: 'Site cleaned', done: false },
  ];
  checklist.forEach((c, i) => {
    const y = 2.0 + i * 0.42;
    slide.addShape('roundRect', { x: 9.45, y, w: 0.25, h: 0.25, fill: { color: c.done ? C.green : C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.02 });
    if (c.done) slide.addText('V', { x: 9.45, y, w: 0.25, h: 0.25, fontSize: 8, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    slide.addText(c.item, { x: 9.8, y, w: 2.3, h: 0.25, fontSize: 8, color: c.done ? C.muted : C.dark, fontFace: 'Arial' });
  });

  // Labels
  slide.addText('Today Screen', { x: 0.8, y: 6.9, w: 3.5, h: 0.3, fontSize: 10, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
  slide.addText('WO Detail + Actions', { x: 4.9, y: 6.9, w: 3.5, h: 0.3, fontSize: 10, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
  slide.addText('Technical Checklist', { x: 9.0, y: 6.9, w: 3.5, h: 0.3, fontSize: 10, bold: true, color: C.dark, align: 'center', fontFace: 'Arial' });
}

// ==========================================
// SLIDE 11: ADMIN & REPORTING
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Administration & Reporting', 'SLA, notifications, audit, and analytics');
  footer(slide, page++);

  // Admin sections
  card(slide, 0.5, 1.3, 3.8, 1.8, 'SLA Management', 'Configurable SLA policies per priority (P1-P4). Response, arrival, and resolution times. Per-customer and per-work-type customization. Automatic countdown timers with Normal, At Risk, and Breached states.', C.amber);
  card(slide, 4.75, 1.3, 3.8, 1.8, 'Notification Engine', 'Configurable templates per event type. Channels: in-app, email, SMS, WhatsApp-ready. Per-user notification preferences. Event-driven notifications for all workflow transitions.', C.accent);
  card(slide, 9.0, 1.3, 3.8, 1.8, 'Audit Logs', 'Every important action logged: user, action, object, previous/new value, timestamp, IP. Full traceability for compliance. Searchable audit trail.', C.muted);

  // Reports section
  slide.addShape('roundRect', { x: 0.5, y: 3.3, w: 12.33, h: 3.7, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
  slide.addText('Reports & Analytics', { x: 0.7, y: 3.4, w: 6, h: 0.3, fontSize: 13, bold: true, color: C.dark, fontFace: 'Arial' });

  const reports = [
    ['Operations', 'WOs by period, customer, site, technician, priority, category'],
    ['SLA Performance', 'Compliance rate, breaches, response/arrival/resolution times'],
    ['Maintenance', 'Corrective, preventive, emergency, recurring failures, repeat incidents'],
    ['Technical', 'Root cause distribution, equipment failure rate, MTTR, MTBF'],
    ['MTTR Calculation', 'Response + Travel + Repair = Resolution. Auto-calculated on closure'],
    ['Export', 'PDF-ready technical intervention reports. CSV/Excel export ready'],
  ];

  reports.forEach((r, i) => {
    const y = 3.8 + i * 0.5;
    slide.addShape('roundRect', { x: 0.7, y, w: 12.0, h: 0.42, fill: { color: C.cardBg }, rectRadius: 0.03 });
    slide.addText(r[0], { x: 0.85, y, w: 2.5, h: 0.42, fontSize: 10, bold: true, color: C.primary, valign: 'middle', fontFace: 'Arial' });
    slide.addText(r[1], { x: 3.4, y, w: 9.0, h: 0.42, fontSize: 10, color: C.muted, valign: 'middle', fontFace: 'Arial' });
  });
}

// ==========================================
// SLIDE 12: DATABASE SCHEMA
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Database Schema', '34 normalized PostgreSQL tables with RLS');
  footer(slide, page++);

  const tableGroups = [
    {
      title: 'Core', color: C.primary,
      tables: ['roles', 'profiles', 'customers', 'contacts', 'sites', 'site_contacts', 'assets', 'alert_recipients', 'alert_recipient_sites']
    },
    {
      title: 'Operations', color: C.accent,
      tables: ['technicians', 'teams', 'team_members', 'vehicles', 'sla_policies', 'work_orders', 'work_order_status_history', 'work_order_assignments', 'work_order_comments', 'work_order_activities']
    },
    {
      title: 'Support', color: C.green,
      tables: ['checklists', 'checklist_items', 'work_order_checklists', 'work_order_checklist_results', 'parts', 'work_order_parts', 'attachments', 'root_causes', 'work_order_root_causes', 'customer_signatures']
    },
    {
      title: 'System', color: C.amber,
      tables: ['notifications', 'notification_templates', 'notification_preferences', 'gps_tracking', 'audit_logs']
    },
  ];

  tableGroups.forEach((group, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.4;
    const y = 1.3 + row * 2.9;

    slide.addShape('roundRect', { x, y, w: 6.0, h: 2.7, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
    slide.addShape('rect', { x, y, w: 6.0, h: 0.4, fill: { color: group.color } });
    slide.addText(`${group.title} (${group.tables.length} tables)`, { x: x + 0.15, y, w: 5.7, h: 0.4, fontSize: 11, bold: true, color: C.white, valign: 'middle', fontFace: 'Arial' });

    group.tables.forEach((t, j) => {
      const tCol = j % 2;
      const tRow = Math.floor(j / 2);
      slide.addText(`• ${t}`, { x: x + 0.2 + tCol * 2.9, y: y + 0.5 + tRow * 0.3, w: 2.8, h: 0.25, fontSize: 9, color: C.dark, fontFace: 'monospace' });
    });
  });

  slide.addText('All tables use UUID primary keys, created_at/updated_at timestamps, foreign key constraints, indexes on frequently-queried columns, and Row Level Security policies.', { x: 0.5, y: 7.0, w: 12.33, h: 0.3, fontSize: 9, italic: true, color: C.muted, align: 'center', fontFace: 'Arial' });
}

// ==========================================
// SLIDE 13: TUTORIAL - GETTING STARTED
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Tutorial: Getting Started', 'Step-by-step guide to using the platform');
  footer(slide, page++);

  const tutorial = [
    { num: '1', title: 'Create an Account', desc: 'Go to the login page. Click "Register". Enter your name, email, password, and select your role (NOC Operator, Technician, etc.). Click "Create Account".', color: C.accent },
    { num: '2', title: 'Sign In', desc: 'After registering, switch to "Sign In" tab. Enter your email and password. You will be redirected to the dashboard.', color: C.green },
    { num: '3', title: 'Explore the Dashboard', desc: 'View KPI cards showing open work orders, critical incidents, SLA status, and MTTR. Charts show distribution by status and priority. Recent work orders appear at the bottom.', color: C.primary },
    { num: '4', title: 'Create a Work Order', desc: 'Click "Work Orders" in the sidebar, then "New WO". Select customer, site, asset. Set priority, work type, and SLA policy. Add problem description and assign a technician.', color: C.amber },
    { num: '5', title: 'Track the Work Order', desc: 'Open any work order to see the full detail view. Track the timeline, add comments, record activities, add parts, upload photos, and complete checklists.', color: C.red },
    { num: '6', title: 'Technician Workflow', desc: 'As a technician, use the mobile interface. Accept the assignment, start travel, mark arrival, diagnose, work, test, and complete — all with sticky action buttons.', color: '8B5CF6' },
    { num: '7', title: 'Review Reports', desc: 'Visit the Reports page to view MTTR, SLA compliance, trends, and breakdowns by customer, priority, and work type. Filter by date range.', color: C.muted },
    { num: '8', title: 'Administer the System', desc: 'As an admin, manage users, SLA policies, teams, notification templates, and review audit logs in the Administration module.', color: C.dark },
  ];

  tutorial.forEach((step, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.4;
    const y = 1.3 + row * 1.45;

    slide.addShape('roundRect', { x, y, w: 6.0, h: 1.3, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
    slide.addShape('circle', { x: x + 0.15, y: y + 0.2, w: 0.5, h: 0.5, fill: { color: step.color } });
    slide.addText(step.num, { x: x + 0.15, y: y + 0.2, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
    slide.addText(step.title, { x: x + 0.8, y: y + 0.1, w: 5.0, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
    slide.addText(step.desc, { x: x + 0.8, y: y + 0.4, w: 5.0, h: 0.85, fontSize: 9, color: C.muted, fontFace: 'Arial', valign: 'top', lineSpacingMultiple: 1.3 });
  });
}

// ==========================================
// SLIDE 14: DEMO DATA
// ==========================================
{
  const slide = pptx.addSlide();
  bg(slide);
  header(slide, 'Demo Data & Integration Points', 'Pre-loaded realistic telecom data');
  footer(slide, page++);

  // Demo data stats
  slide.addText('The platform comes pre-loaded with realistic telecom O&M demo data:', { x: 0.5, y: 1.2, w: 12.33, h: 0.3, fontSize: 13, bold: true, color: C.dark, fontFace: 'Arial' });

  const demoData = [
    { label: '5 Customers', desc: 'Gulf Telecom, Desert Mobile, Coastal Networks, Emirates Fiber, Northern Telecom', color: C.primary },
    { label: '20 Sites', desc: 'Base stations, transmission hubs across UAE with GPS coordinates', color: C.accent },
    { label: '30 Assets', desc: 'Ericsson radio units, baseband, microwave links, routers, power systems, batteries', color: C.green },
    { label: '3 Teams', desc: 'Dubai North, Abu Dhabi Central, Northern Emirates', color: C.amber },
    { label: '4 SLA Policies', desc: 'P1 (2h resolution), P2 (4h), P3 (8h), P4 (24h) with response/arrival times', color: C.red },
    { label: '50 Work Orders', desc: 'Varied statuses (NEW to CLOSED), priorities, SLA states, with timeline history', color: '8B5CF6' },
    { label: '8 Notification Templates', desc: 'Critical alarm, WO created, dispatched, arrived, completed, SLA warning/breach, closure', color: C.muted },
    { label: '14 Root Cause Categories', desc: 'Power, Transmission, Radio, Hardware, Software, Configuration, Fiber, etc.', color: C.dark },
  ];

  demoData.forEach((d, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.4;
    const y = 1.7 + row * 1.2;

    slide.addShape('roundRect', { x, y, w: 6.0, h: 1.1, fill: { color: C.white }, line: { color: C.border, width: 1 }, rectRadius: 0.06 });
    slide.addShape('rect', { x, y, w: 0.06, h: 1.1, fill: { color: d.color } });
    slide.addText(d.label, { x: x + 0.2, y: y + 0.1, w: 5.5, h: 0.3, fontSize: 12, bold: true, color: C.dark, fontFace: 'Arial' });
    slide.addText(d.desc, { x: x + 0.2, y: y + 0.45, w: 5.5, h: 0.6, fontSize: 9, color: C.muted, fontFace: 'Arial', valign: 'top', lineSpacingMultiple: 1.3 });
  });

  // Integration points
  slide.addShape('roundRect', { x: 0.5, y: 6.5, w: 12.33, h: 0.5, fill: { color: C.primary }, rectRadius: 0.04 });
  slide.addText('Integration Ready: External NOC/OSS/BSS systems, SMS/WhatsApp gateways, GIS/Maps APIs, ticketing systems — all via clean service layer interfaces', { x: 0.7, y: 6.5, w: 12.0, h: 0.5, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });
}

// ==========================================
// SLIDE 15: THANK YOU
// ==========================================
{
  const slide = pptx.addSlide();
  slide.background = { color: C.dark };
  slide.addShape('rect', { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.dark } });
  slide.addShape('rect', { x: 0, y: 3.0, w: 13.333, h: 1.5, fill: { color: C.primary } });

  slide.addShape('roundRect', { x: 5.67, y: 1.0, w: 2, h: 2, fill: { color: C.accent }, rectRadius: 0.3 });
  slide.addText('FO', { x: 5.67, y: 1.0, w: 2, h: 2, fontSize: 48, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Arial' });

  slide.addText('Thank You', { x: 0.5, y: 3.1, w: 12.33, h: 0.6, fontSize: 36, bold: true, color: C.white, align: 'center', fontFace: 'Arial' });
  slide.addText('FieldOps — Telecom O&M Work Order Management Platform', { x: 0.5, y: 3.7, w: 12.33, h: 0.4, fontSize: 14, color: 'B0C4D8', align: 'center', fontFace: 'Arial' });

  slide.addText('Questions & Discussion', { x: 0.5, y: 5.0, w: 12.33, h: 0.4, fontSize: 16, color: C.accent, align: 'center', fontFace: 'Arial' });
  slide.addText('Built with Next.js, TypeScript, Tailwind CSS, Supabase, and Recharts', { x: 0.5, y: 5.5, w: 12.33, h: 0.3, fontSize: 11, color: C.muted, align: 'center', fontFace: 'Arial' });
}

// ==========================================
// GENERATE
// ==========================================
pptx.writeFile({ fileName: 'FieldOps-Presentation.pptx' }).then(() => {
  console.log('Presentation generated: FieldOps-Presentation.pptx');
}).catch((err) => {
  console.error('Error generating presentation:', err);
});
