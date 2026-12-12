-- +goose Up
CREATE TABLE roles (
	slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	label text NOT NULL,
	category text NOT NULL REFERENCES categories(slug),
	sort_order int NOT NULL
);

INSERT INTO roles (slug, label, category, sort_order)
VALUES 
	-- Designers
    ('product-designer',           'Product Designer',           'designers',        1),
    ('ux-designer',                'UX Designer',                'designers',        2),
    ('ui-designer',                'UI Designer',                'designers',        3),
    ('brand-designer',             'Brand Designer',             'designers',        4),
    ('graphic-designer',           'Graphic Designer',           'designers',        5),

    -- Developers
    ('web-developer',              'Web Developer',              'developers',       1),
    ('frontend-developer',         'Frontend Developer',         'developers',       2),
    ('full-stack-developer',       'Full-Stack Developer',       'developers',       3),
    ('backend-developer',          'Backend Developer',          'developers',       4),
    ('software-engineer',          'Software Engineer',          'developers',       5),
    ('mobile-developer',           'Mobile Developer',           'developers',       6),
    ('design-engineer',            'Design Engineer',            'developers',       7),
    ('creative-developer',         'Creative Developer',         'developers',       8),

    -- Motion designers
    ('motion-designer',            'Motion Designer',            'motion-designers', 1),
    ('animator',                   'Animator',                   'motion-designers', 2),
    ('3d-artist',                  '3D Artist',                  'motion-designers', 3),

    -- Illustrators
    ('illustrator',                'Illustrator',                'illustrators',     1),
    ('concept-artist',             'Concept Artist',             'illustrators',     2),

    -- Photographers
    ('photographer',               'Photographer',               'photographers',    1),
    ('videographer',               'Videographer',               'photographers',    2);
    
-- +goose Down
SELECT 'down SQL query';
