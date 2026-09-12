-- Supabase Studio Profile View
-- Provides a clean profile view in Supabase Studio Table Editor
CREATE OR REPLACE VIEW profiles AS
SELECT 
    u.id,
    u.email,
    u.display_name,
    u.status,
    u.created_at,
    u.updated_at,
    wm.workspace_id AS default_workspace_id,
    wm.role AS workspace_role
FROM users u
LEFT JOIN (
    SELECT DISTINCT ON (user_id) user_id, workspace_id, role
    FROM workspace_memberships
    ORDER BY user_id, created_at ASC
) wm ON u.id = wm.user_id;

COMMENT ON VIEW profiles IS 'Convenience profile view for Supabase Studio dashboard and frontend profile lookups';
