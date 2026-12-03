const body = JSON.parse($response.body);
if (body && body.code === 0 && body.data) {
  if (body.data.access_token) {
    $persistentStore.write(body.data.access_token, "holivator_access_token");
  }
  if (body.data.refresh_token) {
    $persistentStore.write(body.data.refresh_token, "holivator_refresh_token");
  }
}
$done({});
