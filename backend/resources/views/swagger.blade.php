<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $config->get('ui.title') ?? config('app.name') }} - Swagger UI</title>
    <link rel="stylesheet" href="{{ $config->renderer()->get('cdn') }}/swagger-ui.css">
</head>
<body>
<div id="swagger-ui"></div>
<script src="{{ $config->renderer()->get('cdn') }}/swagger-ui-bundle.js"></script>
<script>
    SwaggerUIBundle({
        spec: @json($spec),
        dom_id: '#swagger-ui',
        deepLinking: true,
        docExpansion: 'list',
        filter: true,
        tryItOutEnabled: true,
        persistAuthorization: true,
        displayRequestDuration: true,
    });
</script>
</body>
</html>
