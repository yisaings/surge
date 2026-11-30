let body = JSON.parse($response.body);
const reqUrl = $request.url;
const roomId = (reqUrl.match(/room_id=(\d+)/) || [])[1];
const accessKey = (reqUrl.match(/access_key=([^&]+)/) || [])[1];
if (body.data && body.data.playurl_info && body.data.playurl_info.playurl === null && roomId && accessKey) {
  const api = 'https://api.live.bilibili.com/room/v1/Room/playUrl?cid=' + roomId + '&platform=html5&quality=4&access_key=' + accessKey;
  $httpClient.get(api, function (error, response, data) {
    try {
      const pj = JSON.parse(data);
      const durl = pj.data && pj.data.durl;
      if (durl && durl.length) {
        body.data.playurl_info.playurl = {
          stream: [{
            protocol_name: 'http_stream',
            format: [{
              format_name: 'flv',
              codec: [{
                codec_name: 'avc',
                current_qn: 10000,
                base_url: durl[0].url,
                url_info: [{ host: '', extra: '', stream_ttl: 0 }]
              }]
            }]
          }]
        };
      }
    } catch (e) {}
    $done({ body: JSON.stringify(body) });
  });
} else {
  $done({ body: $response.body });
}
