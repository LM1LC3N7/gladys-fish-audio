# Third-party notices

## Gladys integration SDK

`@gladysassistant/integration-sdk` (Apache-2.0) is installed from npm and
shipped in the Docker image under `node_modules/` with its own license file.

## Fish Audio

"Fish Audio" is the name of the service this integration talks to, used only
to name it. No Fish Audio code is used (neither its Python nor its JavaScript
SDK): the integration calls the public Fish Audio REST API
(`docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech`) with
Node's built-in `fetch`. The models and prices of `src/constants.js` follow
the public Fish Audio documentation.

Fish Audio and its logo are trademarks of Hanabi AI Inc. This integration is unofficial and is not affiliated with, endorsed or sponsored by Hanabi AI Inc.
