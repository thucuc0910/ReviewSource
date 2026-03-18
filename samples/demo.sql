SELECT *
FROM dbo.Users WITH (NOLOCK)
WHERE LOWER(Email) LIKE '%@example.com'
ORDER BY 1;
