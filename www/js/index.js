var online = navigator.onLine;

var msgErro = function (jqXHR, textStatus, errorThrown) {
    if (jqXHR.status == 500) {
        // Server side error
        swal("Atenção", "Ocorreu um erro no script do servidor contate a equipe de suporte!", "info");
    } else if (jqXHR.status == 404) {
        // Not found
        swal("Atenção", "Procure um local com sinal mais forte de 3g ou com wifi e acione o botão abaixo para ver a manutenção desejada", "info");
    } else{
        swal("Erro", errorThrown, "error");
    }
}

var app = {
    // Application Constructor
    initialize: function () {
        document.addEventListener('deviceready', this.onDeviceReady.bind(this), false);
    },

    // deviceready Event Handler
    //
    // Bind any cordova events here. Common events are:
    // 'pause', 'resume', etc.
    onDeviceReady: function () {
        this.receivedEvent('deviceready');
    },

    // Update DOM on a Received Event
    receivedEvent: function (id) {
        // var parentElement = document.getElementById(id);
        // var listeningElement = parentElement.querySelector('.listening');
        // var receivedElement = parentElement.querySelector('.received');

        // listeningElement.setAttribute('style', 'display:none;');
        // receivedElement.setAttribute('style', 'display:block;');

        console.log('Received Event: ' + id);
    }
};

app.initialize();

function contatoQRCode() {
    swal({
        title: "Contato:",
        text: "Para entrar em contato deve ler uma placa de qrcode antes!",
        type: "info",
        showCancelButton: true,
        confirmButtonColor: "#DD6B55",
        confirmButtonText: "Sim, pode ler!",
        cancelButtonText: "Não",
        closeOnConfirm: false,
        closeOnCancel: false
    }, function (isConfirm) {
        if (isConfirm) {
            lerQRCodeContato();
        } else {
            swal("Cancelado", "Não podemos enviar o contato sem antes realizar leitura!", "info");
        }
    });
}

function confirmarMsg() {
    swal("Contato", 'E-mail enviado com sucesso', "success");
}

function dadosContato(){return{mensagem:$("#mensagem").val(),qrcode:$("#qrcode").val(),
codpessoa:$("#codpessoa").val(),imagem:$("#imagem").val(),
prioridade:$("#prioridade").length?$("#prioridade").val():"media"};}
function enviarChamado(chamado,aoTerminar){$.ajax({
url:"https://manutencaoqrcode.gestccon.com.br/control/ContatoAPPJSON.php",type:"POST",
data:$.param(chamado),dataType:'json',
success:function(data){if(data.situacao){HistoricoChamados.atualizar(chamado.id,{status:"enviado"});
if(aoTerminar)aoTerminar(true);}else{HistoricoChamados.atualizar(chamado.id,{status:"erro",tentativas:(chamado.tentativas||0)+1});
swal("Erro",data.mensagem,"error");if(aoTerminar)aoTerminar(false);}},
error:function(){HistoricoChamados.atualizar(chamado.id,{status:"pendente",tentativas:(chamado.tentativas||0)+1});
if(aoTerminar)aoTerminar(false);}});}
function reenviarPendentes(){if(!navigator.onLine||typeof HistoricoChamados==="undefined")return;
AppUtils.pendentes(HistoricoChamados.ler()).forEach(function(c){enviarChamado(c);});}
window.addEventListener("online",reenviarPendentes);
document.addEventListener("deviceready",reenviarPendentes,false);
function enviarContato(){var dados=dadosContato();var erro=AppUtils.validateContato(dados);
if(erro){swal("Atenção",erro,"info");return;}
var chamado=HistoricoChamados.adicionar(AppUtils.criarChamado(dados));
if(!navigator.onLine){swal("Sem conexão","Chamado salvo no histórico e será enviado quando a rede voltar.","info");return;}
enviarChamado(chamado,function(ok){if(ok){confirmarMsg();setTimeout('closeBrowser();',1500);}
else{swal("Atenção","Não foi possível enviar agora. O chamado ficou pendente no histórico para reenvio.","info");}});}

function closeBrowser() {
    if (history.length == 1) {
        window.open('mobile/close');
    } else {
        history.back();
    }
}

// Função para LER QRCode
function lerQRCodeContato() {
    cordova.plugins.barcodeScanner.scan(function (result) {
        var qrcode = AppUtils.parseQrCode(result.text);
        if (qrcode != undefined && qrcode != "") {
            localStorage.setItem('ultQrCodeLido', qrcode);
        }        
        window.open('contato.html');

    }, function (error) {
        swal("Erro", "Erro ao realizar escaneamento: " + error, "error");
    }, {
        preferFrontCamera: false, // iOS and Android
        showFlipCameraButton: true, // iOS and Android
        showTorchButton: true, // iOS and Android
        torchOn: true, // Android, launch with the torch switched on (if available)
        prompt: "Coloque um código de barras dentro da área de digitalização", // Android
        resultDisplayDuration: 500, // Android, display scanned text for X ms. 0 suppresses it entirely, default 1500
        formats: "QR_CODE,PDF_417", // default: all but PDF_417 and RSS_EXPANDED
        orientation: "landscape", // Android only (portrait|landscape), default unset so it rotates with the device
        disableAnimations: true, // iOS
        disableSuccessBeep: false // iOS
    });
}