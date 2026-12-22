'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const AppUtils = require('../www/js/app-utils');

test('parseQrCode extrai o código depois do primeiro hífen', () => {
    assert.equal(AppUtils.parseQrCode('placa-12345'), '12345');
    assert.equal(AppUtils.parseQrCode('a-b-c'), 'b');
});

test('parseQrCode sem hífen devolve o texto inteiro', () => {
    assert.equal(AppUtils.parseQrCode('12345'), '12345');
    assert.equal(AppUtils.parseQrCode(''), '');
});

test('parseQrCode trata nulo e indefinido como vazio', () => {
    assert.equal(AppUtils.parseQrCode(null), '');
    assert.equal(AppUtils.parseQrCode(undefined), '');
});

test('validateLogin exige e-mail e senha', () => {
    assert.equal(AppUtils.validateLogin('', 'segredo'), 'Por favor preencha e-mail!');
    assert.equal(AppUtils.validateLogin(null, 'segredo'), 'Por favor preencha e-mail!');
    assert.equal(AppUtils.validateLogin('a@b.com', ''), 'Por favor preencha senha!');
    assert.equal(AppUtils.validateLogin('a@b.com', null), 'Por favor preencha senha!');
    assert.equal(AppUtils.validateLogin('a@b.com', 'segredo'), null);
});

test('ajaxErrorMessage mapeia 500 e 404 e repassa os demais erros', () => {
    assert.match(AppUtils.ajaxErrorMessage(500, 'x'), /erro no script do servidor/);
    assert.match(AppUtils.ajaxErrorMessage(404, 'x'), /sinal mais forte/);
    assert.equal(AppUtils.ajaxErrorMessage(0, 'timeout'), 'timeout');
});
