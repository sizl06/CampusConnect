INSERT INTO events (title, club, category, event_date, seats, description, location) VALUES
('Hackathon 2026', 'Coding Club', 'Tech', '2026-12-05', 100, 'Build something useful with a team in this campus hackathon.', 'Innovation Lab'),
('Cultural Night', 'Music Society', 'Cultural', '2026-12-12', 300, 'An evening of music, dance and performances.', 'Main Auditorium'),
('Inter-college Cricket', 'Sports Club', 'Sports', '2026-12-18', 60, 'Represent the campus in the inter-college cricket tournament.', 'Sports Ground'),
('AI Workshop', 'AI Club', 'Tech', '2026-12-20', 80, 'A practical introduction to applied AI and machine learning.', 'Block B, Lab 3'),
('Dance Competition', 'Dance Club', 'Cultural', '2026-12-22', 150, 'Showcase choreography across styles and crews.', 'Open Air Theatre'),
('Web Dev Bootcamp', 'Coding Club', 'Tech', '2026-12-28', 50, 'A hands-on full-stack web development session.', 'Computer Lab 2')
ON CONFLICT DO NOTHING;
