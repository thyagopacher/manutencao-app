(function (root, factory) {
    var utils = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = utils;
    }
    root.AppUtils = utils;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // QR codes das placas podem vir como "prefixo-codigo"; o app usa a parte
    // depois do primeiro hífen. Sem hífen, usa o texto inteiro.
    function parseQrCode(text) {
        if (text == null) {
            return '';
        }
        var value = String(text);
        var dash = value.indexOf('-');
        return dash === -1 ? value : value.split('-')[1];
    }

    // Mesma validação que loginApp fazia antes de chamar o servidor.
    function validateLogin(email, senha) {
        if (email == null || email === '') {
            return 'Por favor preencha e-mail!';
        }
        if (senha == null || senha === '') {
            return 'Por favor preencha senha!';
        }
        return null;
    }

    // Mesmas mensagens de msgErro para falhas AJAX.
    function ajaxErrorMessage(status, errorThrown) {
        if (status === 500) {
            return 'Ocorreu um erro no script do servidor contate a equipe de suporte!';
        }
        if (status === 404) {
            return 'Procure um local com sinal mais forte de 3g ou com wifi e acione o botão abaixo para ver a manutenção desejada';
        }
        return errorThrown;
    }

    return {
        parseQrCode: parseQrCode,
        validateLogin: validateLogin,
        ajaxErrorMessage: ajaxErrorMessage
    };
});
