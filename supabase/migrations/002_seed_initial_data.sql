-- =============================================================================
-- Tharun Portfolio CMS — Initial Seed Data (Confirmed Static Data Only)
-- Migration: 002_seed_initial_data.sql
--
-- Safe to run once after 001_portfolio_cms_schema.sql.
-- Does NOT invent achievements, marks, responsibilities, or fake links.
-- =============================================================================

-- Primary profile
insert into public.profiles (
  slug, display_name, greeting, headline, hero_heading, hero_intro,
  about_lead, about_paragraphs, career_interests, technical_interests,
  location, email, avatar_url, active_resume_url, github_username, github_url,
  linkedin_url, status
) values (
  'primary',
  'Tharun',
  'HELLO, I''M THARUN',
  'AI/ML Engineer | Data Analyst | GenAI Developer | Data Scientist',
  'Building Intelligent Solutions Through Technology.',
  'I''m a Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning, passionate about developing intelligent applications, exploring data-driven solutions, and building impactful software products.',
  'I''m Tharun, a B.Tech Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at Kuppam Engineering College (graduating in 2027).',
  array[
    'My work and studies focus on building intelligent applications, analyzing structured and unstructured data, solving practical technical problems, and turning ideas into reliable software products.',
    'I enjoy working at the intersection of Artificial Intelligence, Data Science, Analytics, Generative AI, and Python-driven software engineering—bridging clean engineering practices with data-informed thinking.'
  ],
  array[
    'Artificial Intelligence and Machine Learning',
    'Data Science',
    'Data Analytics',
    'Generative AI',
    'Python Development',
    'Software Engineering'
  ],
  array[
    'Intelligent Application Design',
    'Exploratory Data Analysis & Insights',
    'LLM Workflows & Generative Systems',
    'Clean, Maintainable Full-Stack Engineering'
  ],
  'Kuppam',
  '',
  '',
  '/resume.pdf',
  'tharun11178',
  'https://github.com/tharun11178',
  '',
  'published'
)
on conflict (slug) do nothing;

-- Site settings
insert into public.site_settings (
  key, site_title, site_description, canonical_url, og_image_url,
  footer_text, contact_heading, contact_intro, status
) values (
  'default',
  'Tharun | AI/ML Engineer, Data Analyst & GenAI Developer',
  'Personal portfolio of Tharun, a Computer Science and Engineering student specializing in AI and Machine Learning, Data Science, Data Analytics and Generative AI.',
  '',
  '/images/og-placeholder.svg',
  'Built with React, TypeScript, Tailwind CSS, Motion & Supabase.',
  'Let''s Build Something Intelligent Together.',
  'I''m always interested in connecting with developers, recruiters, researchers and people working on innovative technology.',
  'published'
)
on conflict (key) do nothing;

-- Social links
insert into public.social_links (platform, label, url, icon, display_order, status)
select * from (values
  ('github', 'GitHub', 'https://github.com/tharun11178', 'github', 1, 'published'),
  ('linkedin', 'LinkedIn', '', 'linkedin', 2, 'draft')
) as v(platform, label, url, icon, display_order, status)
where not exists (select 1 from public.social_links);

-- Education
insert into public.education (
  degree, full_degree, institution, graduation_year, cgpa,
  coursework, relevant_subjects, academic_achievements, display_order, status
)
select
  'B.Tech – Computer Science and Engineering (AI & ML)',
  'Artificial Intelligence and Machine Learning Specialization',
  'Kuppam Engineering College',
  '2027',
  '',
  array[]::text[],
  array[]::text[],
  array[]::text[],
  1,
  'published'
where not exists (select 1 from public.education);

-- Internships (confirmed org/role/period only)
insert into public.experiences (
  organization, role, period, employment_type, location,
  responsibilities, technologies, tasks_completed, skills_developed,
  certificate_url, display_order, status
)
select * from (values
  ('Vault Sphere', 'AI/ML Developer Intern', 'May 2026 – July 2026', '', '', array[]::text[], array[]::text[], array[]::text[], array[]::text[], '', 1, 'published'),
  ('Learn Square IT', 'Python Full Stack with AI/ML Developer Intern', 'April 2026 – June 2026', '', '', array[]::text[], array[]::text[], array[]::text[], array[]::text[], '', 2, 'published')
) as v(organization, role, period, employment_type, location, responsibilities, technologies, tasks_completed, skills_developed, certificate_url, display_order, status)
where not exists (select 1 from public.experiences);

-- Projects (initial unverified showcase slots)
insert into public.projects (
  slug, title, description, categories, category_label, technologies,
  is_featured, completion_status, visual_theme, overview, disclaimer,
  assets_folder, display_order, status
) values
  (
    'federated-swarm-intelligence',
    'Privacy-Preserving Federated Swarm Intelligence',
    'A privacy-focused distributed learning project exploring multiple clients, local model training, and centralized model aggregation.',
    array['ai-ml', 'data-science'],
    'AI / ML · Federated Learning',
    array['Python', 'PyTorch', 'Federated Learning', 'Docker', 'MNIST', 'Git & GitHub'],
    true,
    'Verification Pending',
    'federated',
    'A privacy-focused distributed learning project designed around multiple decentralized clients performing local training and sharing updates for centralized model aggregation rather than raw data.',
    'Collaborative group project owned by collaborator Prince-1010 (attributed separately in the GitHub section).',
    'public/projects/federated-learning/',
    1,
    'published'
  ),
  (
    'careguide-ai',
    'CareGuide AI Healthcare Assistant',
    'A Generative AI application concept focused on accessible healthcare guidance and structured user assistance.',
    array['generative-ai', 'ai-ml'],
    'Generative AI · AI Application',
    array['Generative AI'],
    true,
    'Verification Pending',
    'healthcare',
    'CareGuide AI Healthcare Assistant is listed as a Generative AI / AI Application showcase slot.',
    'Important: This portfolio entry does not make medical accuracy, diagnostic, or clinical efficacy claims.',
    'public/projects/careguide-ai/',
    2,
    'published'
  ),
  (
    'ai-style-wellness-advisor',
    'AI Personal Style & Wellness Advisor',
    'An AI application concept exploring interactive user inputs and personalized style and wellness recommendations.',
    array['ai-ml', 'generative-ai'],
    'AI Application',
    array['AI Application'],
    true,
    'Verification Pending',
    'wellness',
    'Showcase entry reserved for the AI Personal Style & Wellness Advisor application concept.',
    '',
    'public/projects/style-wellness/',
    3,
    'published'
  ),
  (
    'seva-x',
    'Seva-X Government Scheme Aggregator',
    'A full-stack social-impact project slot covering government scheme discovery, eligibility exploration, and accessible information delivery.',
    array['full-stack'],
    'Full Stack · Social Impact',
    array['Full Stack'],
    false,
    'Verification Pending',
    'civic',
    'Showcase entry for Seva-X Government Scheme Aggregator.',
    'Only features confirmed in the actual project repository should be treated as live.',
    'public/projects/seva-x/',
    4,
    'published'
  )
on conflict (slug) do nothing;

-- Research entry (status accurately set to Research in progress)
insert into public.research (
  title, abstract, problem_statement, objectives, methodology,
  proposed_improvements, technologies, publication_status, publication_info,
  display_order, status
)
select
  'AMG-DM Research Work',
  'Placeholder — add the verified abstract summarizing the research scope, motivation, and direction of the AMG-DM work.',
  'Placeholder — document the specific technical gap or problem addressed by AMG-DM.',
  array['Placeholder — add verified primary research objective.', 'Placeholder — add verified evaluation or validation objective.'],
  'Placeholder — outline the verified framework, dataset setup, and experimental methodology.',
  'Placeholder — describe verified methodological improvements compared to baseline approaches.',
  array[]::text[],
  'Research in progress',
  'Not submitted or published yet (status to be updated once verified).',
  1,
  'published'
where not exists (select 1 from public.research);

-- Achievements (accurate non-award statuses)
insert into public.achievements (
  title, organization, event_date, category, description, achievement_status, display_order, status
)
select * from (values
  ('Smart India Hackathon (SIH)', '', '', 'Hackathon', 'Placeholder entry — confirm participation status, edition/year, team role, and problem statement.', 'Verification Pending', 1, 'published'),
  ('Datathon 2026', '', '2026', 'Datathon', 'Placeholder entry for Datathon 2026 registration/participation tracking. Do not display as an award unless verified.', 'Registered', 2, 'published'),
  ('OSDHack 2026', '', '2026', 'Hackathon', 'Placeholder entry — add verified organization, participation status, date, and project details.', 'Verification Pending', 3, 'published'),
  ('Technical Symposium Participation', '', '', 'Symposium', 'Placeholder entry — add verified symposium name, institution, date, and participation proof.', 'Verification Pending', 4, 'published'),
  ('AI Agents Events', '', '', 'Event', 'Placeholder entry — add verified event titles, host organizations, and dates.', 'Verification Pending', 5, 'published'),
  ('Technical Certifications', '', '', 'Certification', 'Placeholder slot for verified certifications stored in Supabase Storage or public/certificates/.', 'Verification Pending', 6, 'published')
) as v(title, organization, event_date, category, description, achievement_status, display_order, status)
where not exists (select 1 from public.achievements);

-- Skills (all unassigned proficiency until confirmed by admin)
insert into public.skills (name, category, proficiency, icon, display_order, status)
select * from (values
  ('Python', 'Programming', 'unassigned', 'code', 1, 'published'),
  ('JavaScript', 'Programming', 'unassigned', 'code', 2, 'published'),
  ('TypeScript', 'Programming', 'unassigned', 'code', 3, 'published'),
  ('Java', 'Programming', 'unassigned', 'code', 4, 'published'),
  ('Machine Learning', 'AI/ML', 'unassigned', 'brain', 5, 'published'),
  ('Scikit-learn', 'AI/ML', 'unassigned', 'brain', 6, 'published'),
  ('NumPy', 'AI/ML', 'unassigned', 'brain', 7, 'published'),
  ('Pandas', 'AI/ML', 'unassigned', 'brain', 8, 'published'),
  ('Natural Language Processing', 'AI/ML', 'unassigned', 'brain', 9, 'published'),
  ('Generative AI', 'AI/ML', 'unassigned', 'brain', 10, 'published'),
  ('Large Language Models', 'AI/ML', 'unassigned', 'brain', 11, 'published'),
  ('Deep Learning', 'AI/ML', 'unassigned', 'brain', 12, 'published'),
  ('Python for Data Analysis', 'Data Science', 'unassigned', 'chart', 13, 'published'),
  ('Exploratory Data Analysis', 'Data Science', 'unassigned', 'chart', 14, 'published'),
  ('Statistics', 'Data Science', 'unassigned', 'chart', 15, 'published'),
  ('SQL', 'Data Analytics', 'unassigned', 'chart', 16, 'published'),
  ('Excel', 'Data Analytics', 'unassigned', 'chart', 17, 'published'),
  ('Power BI', 'Data Analytics', 'unassigned', 'chart', 18, 'published'),
  ('Data Cleaning', 'Data Analytics', 'unassigned', 'chart', 19, 'published'),
  ('Data Visualization', 'Data Analytics', 'unassigned', 'chart', 20, 'published'),
  ('HTML', 'Frontend', 'unassigned', 'layout', 21, 'published'),
  ('CSS', 'Frontend', 'unassigned', 'layout', 22, 'published'),
  ('React', 'Frontend', 'unassigned', 'layout', 23, 'published'),
  ('Vite', 'Frontend', 'unassigned', 'layout', 24, 'published'),
  ('Tailwind CSS', 'Frontend', 'unassigned', 'layout', 25, 'published'),
  ('Node.js', 'Backend', 'unassigned', 'server', 26, 'published'),
  ('Express.js', 'Backend', 'unassigned', 'server', 27, 'published'),
  ('FastAPI', 'Backend', 'unassigned', 'server', 28, 'published'),
  ('REST APIs', 'Backend', 'unassigned', 'server', 29, 'published'),
  ('MySQL', 'Databases', 'unassigned', 'database', 30, 'published'),
  ('PostgreSQL', 'Databases', 'unassigned', 'database', 31, 'published'),
  ('MongoDB', 'Databases', 'unassigned', 'database', 32, 'published'),
  ('SQLite', 'Databases', 'unassigned', 'database', 33, 'published'),
  ('Git', 'Tools and Technologies', 'unassigned', 'wrench', 34, 'published'),
  ('GitHub', 'Tools and Technologies', 'unassigned', 'wrench', 35, 'published'),
  ('Docker', 'Tools and Technologies', 'unassigned', 'wrench', 36, 'published'),
  ('VS Code', 'Tools and Technologies', 'unassigned', 'wrench', 37, 'published'),
  ('AWS', 'Tools and Technologies', 'unassigned', 'wrench', 38, 'published'),
  ('Azure ML', 'Tools and Technologies', 'unassigned', 'wrench', 39, 'published'),
  ('Google Cloud', 'Tools and Technologies', 'unassigned', 'wrench', 40, 'published')
) as v(name, category, proficiency, icon, display_order, status)
where not exists (select 1 from public.skills);
