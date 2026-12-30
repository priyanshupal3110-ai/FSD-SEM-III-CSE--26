# 05 · Student records REST API

### Local setup

1. Install Node.js 22.13+ and start MongoDB locally, or prepare a MongoDB Atlas connection string.
2. Run `npm install` in this directory.
3. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on Linux/macOS. Set MONGODB_URI and PORT as needed. Keep credentials out of Git.
4. Run `npm start`. The server waits for MongoDB and the unique email index before accepting requests.

### API reference

Base URL is http://127.0.0.1:5000. Use JSON request bodies. Replace :id with the returned _id.

| Request | Success | Result |
| --- | --- | --- |
| POST /students | 201 | Created record with automatic enrollmentDate |
| GET /students | 200 | All records |
| GET /students?minAge=20 | 200 | Students aged 20 or older |
| GET /students/:id | 200 | One student |
| PUT /students/:id | 200 | Updated record, retaining omitted fields |
| DELETE /students/:id | 200 | Removed record |

### Try the full flow in PowerShell

```powershell
$url = 'http://127.0.0.1:5000/students'
$data = @{name='Asha'; email='asha@example.org'; age=19; course='CSE'} | ConvertTo-Json
$s = Invoke-RestMethod $url -Method Post -ContentType application/json -Body $data
$item = "$url/$($s._id)"
Invoke-RestMethod $item
Invoke-RestMethod $item -Method Put -ContentType application/json -Body '{"age":20}'
Invoke-RestMethod "$($url)?minAge=20"
Invoke-RestMethod $item -Method Delete
```

Name, email, age and course are required. Age must be an integer of at least 18. Emails are trimmed and lowercased. Duplicate emails, invalid fields, malformed IDs and invalid filters return 400. A valid ID with no matching record returns 404.

Run `npm test` with local MongoDB on port 27017. Tests use a randomly named database and remove it afterward. The test ignores your application URI. The API is intended for local coursework and has no authentication.
