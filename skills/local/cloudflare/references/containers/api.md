# Containers API

Use the [Durable Object Container API](https://developers.cloudflare.com/containers/api/durable-object-container/index.md) (`this.ctx.container`) for methods, signatures, and examples. The `@cloudflare/containers` package and its `Container` class are deprecated: do not start new code on them, and move existing code with the [migration guide](https://developers.cloudflare.com/containers/guides/migrate-to-durable-object-container-api/index.md). `start()` does not wait for a port and does not allow Internet access unless `enableInternet: true` is passed.

| Task | Documentation |
| --- | --- |
| Forward HTTP or WebSocket requests | [`getTcpPort(port).fetch()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#gettcpport) plus your own request routing |
| Start a process, wait for ports, stop, or destroy it | [`start()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#start), a readiness check through [`getTcpPort()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#gettcpport), [`signal()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#signal), and [`destroy()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#destroy) |
| React to startup, exit, errors, or idle expiry | [`monitor()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#monitor) and [`setInactivityTimeout()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#setinactivitytimeout) |
| Inspect state or run a command in the container | [`running`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#running), [`inspect()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#inspect), and [`exec()`](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#exec) |
| Schedule callbacks | [Durable Object alarms](https://developers.cloudflare.com/durable-objects/api/alarms/index.md) |
| Address named instances or select stateless instances | [`getByName()`](https://developers.cloudflare.com/durable-objects/api/namespace/index.md#getbyname) and [scaling and routing](https://developers.cloudflare.com/containers/configuration/scaling-and-routing/index.md) |
| Communicate over TCP from a Durable Object | [TCP port API](https://developers.cloudflare.com/containers/api/durable-object-container/index.md#gettcpport) |
