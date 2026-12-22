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


    var PRIORIDADES = ['baixa', 'media', 'alta', 'urgente'];
    var STATUS = ['pendente', 'enviado', 'erro'];
    function normalizePrioridade(v){v=String(v==null?'':v).toLowerCase().trim();return PRIORIDADES.indexOf(v)===-1?'media':v;}
    function normalizeStatus(v){v=String(v==null?'':v).toLowerCase().trim();return STATUS.indexOf(v)===-1?'pendente':v;}
    function validateContato(dados){dados=dados||{};var m=String(dados.mensagem==null?'':dados.mensagem).trim();
      if(!m)return 'Não pode enviar sem mensagem!';
      if(m.length>200)return 'Mensagem deve ter no máximo 200 caracteres!';
      if(!String(dados.qrcode==null?'':dados.qrcode).trim())return 'Leia uma placa de QR code antes de enviar!';
      return null;}
    function criarChamado(dados,agora){dados=dados||{};var ts=agora||new Date().toISOString();
      return {id:dados.id||('ch-'+Date.parse(ts)+'-'+Math.floor(Math.random()*100000)),
      mensagem:String(dados.mensagem||'').trim(),qrcode:String(dados.qrcode||''),
      codpessoa:String(dados.codpessoa||''),imagem:dados.imagem||'',
      prioridade:normalizePrioridade(dados.prioridade),status:normalizeStatus(dados.status),
      criadoEm:ts,atualizadoEm:ts,tentativas:dados.tentativas||0};}
    function filtrarHistorico(lista,filtro){filtro=filtro||{};var termo=String(filtro.termo||'').toLowerCase().trim();
      return (lista||[]).filter(function(c){
        if(filtro.status&&normalizeStatus(c.status)!==filtro.status)return false;
        if(filtro.prioridade&&normalizePrioridade(c.prioridade)!==filtro.prioridade)return false;
        if(!termo)return true;
        return [c.mensagem,c.qrcode,c.id].join(' ').toLowerCase().indexOf(termo)!==-1;
      }).slice().sort(function(a,b){return String(b.criadoEm).localeCompare(String(a.criadoEm));});}
    function pendentes(lista){return (lista||[]).filter(function(c){return normalizeStatus(c.status)!=='enviado';});}
    function csvEscape(v){v=String(v==null?'':v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
    function historicoParaCsv(lista){var linhas=['id;criadoEm;qrcode;prioridade;status;tentativas;mensagem'];
      (lista||[]).forEach(function(c){linhas.push([c.id,c.criadoEm,c.qrcode,normalizePrioridade(c.prioridade),normalizeStatus(c.status),c.tentativas||0,c.mensagem].map(csvEscape).join(';'));});
      return linhas.join('\n');}

    return {
        parseQrCode: parseQrCode,
        validateLogin: validateLogin,
        ajaxErrorMessage: ajaxErrorMessage,
        PRIORIDADES: PRIORIDADES, STATUS: STATUS,
        normalizePrioridade: normalizePrioridade, normalizeStatus: normalizeStatus,
        validateContato: validateContato, criarChamado: criarChamado,
        filtrarHistorico: filtrarHistorico, pendentes: pendentes,
        historicoParaCsv: historicoParaCsv
    };
});
