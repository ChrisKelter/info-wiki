-- insert users
insert into user_model (username, first_name, last_name, create_date, email)
values ('admin', 'Admin', 'Istrator',
        CURRENT_TIMESTAMP(), 'admin@example.com');
insert into user_user_role
values ('admin', 'ADMIN');
insert into user_user_role
values ('admin', 'STUDENT');


-- insert into user_model (username, password, first_name, last_name, create_date, email) values ('testuser@spring.security.saml', '$2a$10$UAX93rcb0ux.UfkSUL8wOOKqIxzzV/oWRriGUT/tiwMjyFnRB4y3S', 'SAML', 'TEST', CURRENT_TIMESTAMP(), 'susi@kelter.at');
-- insert into user_user_role values ('testuser@spring.security.saml', 'STUDENT');
-- insert into user_user_role values ('testuser@spring.security.saml', 'ADMIN');

-- insert test folders
insert into folder_model (id, name, parent_id)
values (-1, 'Bachelor Informatik', NULL),
       (-2, 'Master Informatik', NULL),
       (-3, 'Master Software Engineering', NULL);
insert into folder_model (id, name, parent_id)
values (-4, 'Pflichtmodule', -1),
       (-5, 'Ausgewählte Kapitel', -1),
       (-6, 'Wahlmodule', -1);
insert into folder_model (id, name, parent_id)
values (-7, 'Einführung in die Theoretische Informatik', -4),
       (-8, 'Einführung in die Programmierung', -4),
       (-9, 'Rechnerarchitekturen', -4);
insert into folder_model (id, name, parent_id)
values (-10, 'VO', -7),
       (-11, 'PS', -7);
