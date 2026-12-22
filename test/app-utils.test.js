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

test('validateContato exige mensagem, limite e QR code', () => {
    assert.match(AppUtils.validateContato({mensagem:'',qrcode:'1'}), /sem mensagem/);
    assert.match(AppUtils.validateContato({mensagem:'x'.repeat(201),qrcode:'1'}), /200/);
    assert.match(AppUtils.validateContato({mensagem:'vazamento',qrcode:''}), /QR code/);
    assert.equal(AppUtils.validateContato({mensagem:'vazamento',qrcode:'42'}), null);
});
test('criarChamado normaliza prioridade/status e pendentes filtra enviados', () => {
    const c = AppUtils.criarChamado({mensagem:' porta ',qrcode:'7',prioridade:'ALTA'}, '2026-12-22T20:00:00.000Z');
    assert.equal(c.mensagem, 'porta'); assert.equal(c.prioridade, 'alta'); assert.equal(c.status, 'pendente');
    assert.equal(AppUtils.normalizePrioridade('x'), 'media');
    assert.equal(AppUtils.pendentes([c,{status:'enviado'}]).length, 1);
});
test('filtrarHistorico busca, filtra e ordena do mais novo', () => {
    const lista=[{id:'1',mensagem:'vazamento banheiro',qrcode:'10',status:'pendente',prioridade:'alta',criadoEm:'2026-12-21'},
                 {id:'2',mensagem:'lampada',qrcode:'11',status:'enviado',prioridade:'baixa',criadoEm:'2026-12-22'}];
    assert.deepEqual(AppUtils.filtrarHistorico(lista,{termo:'vazamento'}).map(c=>c.id),['1']);
    assert.deepEqual(AppUtils.filtrarHistorico(lista,{status:'enviado'}).map(c=>c.id),['2']);
    assert.deepEqual(AppUtils.filtrarHistorico(lista,{}).map(c=>c.id),['2','1']);
});
test('historicoParaCsv escapa separador e aspas', () => {
    const csv=AppUtils.historicoParaCsv([{id:'1',criadoEm:'2026-12-22',qrcode:'10',prioridade:'alta',status:'pendente',tentativas:1,mensagem:'a;b "c"'}]);
    assert.match(csv,/^id;criadoEm/);
    assert.ok(csv.includes('"a;b ""c"""'));
});
