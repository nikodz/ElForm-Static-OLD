var WebSocketApi = function (options) {
    var webSocket;
    var _options = options;
    var attempts = [];

    function initialize() {
        openConnection();
    }

    function openConnection() {
        var subprotocols = new Array();

        if (_options.usePlainTextSubProtocol) {
            subprotocols.push('aspnetcore-ws.plaintext');
        }

        if (_options.useJsonSubProtocol) {
            subprotocols.push('aspnetcore-ws.json');
        }

        webSocket = subprotocols.length === 0
            ? new WebSocket(_options.url)
            : new WebSocket(_options.url, subprotocols);
        if (_options.onMessage) {
            webSocket.onmessage = _options.onMessage;
        }
        if (_options.onOpen) {
            webSocket.onopen = _options.onOpen;
        }
        webSocket.onclose = function () {
            setTimeout(function () {
                while (attempts.length >= 3) {
                    attempts.shift();
                }
                attempts.push(new Date().getTime() / 1000);
                if (attempts.length === 3 && attempts[2] - attempts[0] < 10) {
                    return;
                }
                openConnection();
            }, 2000);
        };
    }

    function close(skipCallback) {
        if (skipCallback) {
            webSocket.onclose = null;
        }
        webSocket.close();
    }

    function send(message) {
        webSocket.send(JSON.stringify(message));
    }

    initialize();

    return {
        send: send,
        close: close
    };
};