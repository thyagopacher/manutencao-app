// Histórico local de chamados e fila offline (localStorage), sem backend novo.
(function(){'use strict';var CHAVE='historicoChamados';
function ler(){try{return JSON.parse(localStorage.getItem(CHAVE)||'[]');}catch(e){return[];}}
function salvar(l){localStorage.setItem(CHAVE,JSON.stringify(l||[]));}
function adicionar(c){var l=ler();l.push(c);salvar(l);return c;}
function atualizar(id,patch){var l=ler().map(function(c){if(c.id!==id)return c;
var n=Object.assign({},c,patch||{});n.atualizadoEm=new Date().toISOString();return n;});salvar(l);return l;}
window.HistoricoChamados={ler:ler,salvar:salvar,adicionar:adicionar,atualizar:atualizar,CHAVE:CHAVE};})();
