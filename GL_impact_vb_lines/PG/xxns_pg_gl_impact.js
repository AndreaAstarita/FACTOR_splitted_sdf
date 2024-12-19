/**
 * Module Description
 * 
 * Version    Date            Author           Remarks
 * 1.00       30 Nov 2022     M3G
 *
 */

// IMPORTANTE ==> RICORDA: lo script scatta al SALVATAGGIO DEL RECORD e non alla pressione del pulsante GL plug-in
function customizeGlImpact(transactionRecord, standardLines, customLines, book) {
    // FUNZIONE PRINCIPALE GL PLUG-IN
    var departmentContiStorno = 1017; // Corrisponde al conto: SERVIZI CORPORATE : SERVIZI CORPORATE : 1000
    // IN PRODUZIONE DEVO SOSTITUIRLO CON : 1113 
    // IN SANDBOX è : 1017
    // Li trovi sotto: Setup -> Company -> Departments
    nlapiLogExecution('DEBUG', 'START PLUGIN');
    function stornaConti(contoOut, index) {
        nlapiLogExecution('DEBUG', 'sono in storna conti');
        // Solo se i gli ammontare sono diversi da 0 vengono presi in considerazione i conti:
        if (parseInt(standardLines.getLine(index).getCreditAmount()) !== 0) {
            nlapiLogExecution('DEBUG', "sono dentro l'IF del credit !== 0", standardLines.getLine(index).getCreditAmount());
            // Linea di storno:
            var newLine = customLines.addNewLine();
            newLine.setDebitAmount(standardLines.getLine(index).getCreditAmount());
            newLine.setAccountId(standardLines.getLine(index).getAccountId());
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
            // transactionRecord.getFieldValue('entity')
            // Linea sostituzione conto:
            var newLine = customLines.addNewLine();
            newLine.setCreditAmount(standardLines.getLine(index).getCreditAmount());
            newLine.setAccountId(contoOut);
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(departmentContiStorno);
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));

            nlapiLogExecution('DEBUG', "HO STORNATO LA LINEA DI CREDITO", standardLines.getLine(index).getCreditAmount());
        }
        // stessa cosa nel caso sia un debit invece di un credit:
        if (parseInt(standardLines.getLine(index).getDebitAmount()) !== 0) {
            nlapiLogExecution('DEBUG', "sono dentro l'IF del debit !== 0", standardLines.getLine(index).getDebitAmount());
            // Linea di storno:
            var newLine = customLines.addNewLine();
            newLine.setCreditAmount(standardLines.getLine(index).getDebitAmount());
            newLine.setAccountId(standardLines.getLine(index).getAccountId());
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(standardLines.getLine(index).getDepartmentId());
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));
            // transactionRecord.getFieldValue('entity')

            // Linea sostituzione conto:
            var newLine = customLines.addNewLine();
            newLine.setDebitAmount(standardLines.getLine(index).getDebitAmount());
            newLine.setAccountId(contoOut);
            newLine.setClassId(standardLines.getLine(index).getClassId());
            newLine.setLocationId(standardLines.getLine(index).getLocationId());
            newLine.setDepartmentId(departmentContiStorno);
            newLine.setMemo(standardLines.getLine(index).getMemo());
            newLine.setEntityId(parseInt(transactionRecord.getFieldValue('entity')));

            nlapiLogExecution('DEBUG', "HO STORNATO LA LINEA DI DEBITO", standardLines.getLine(index).getCreditAmount());
        }
    } // FINE FUNZIONE STORNA CONTI


    function correzioneGL(contiNuovi, item_expense_account, amount) {
        nlapiLogExecution('DEBUG', 'N standardLines: ', standardLines.getCount());
        nlapiLogExecution('DEBUG', 'Array passati a correzioneGL: ',
            'item_expense_account: ' + item_expense_account +
            '<br>amount: ' + amount + '<br>contiNuovi: ' + contiNuovi);

        for (var i = 0; i < standardLines.getCount(); i++) {
            nlapiLogExecution('DEBUG', 'i', i);
            var contoCorretto = 0;
            var currLine = standardLines.getLine(i);
            nlapiLogExecution('DEBUG', 'ANALIZZO LA CURRENT LINE DEL GL:');
            nlapiLogExecution('DEBUG', 'currLine: ', currLine);
            nlapiLogExecution('DEBUG', 'JSON.stringify currLine: ', JSON.stringify(currLine));
            nlapiLogExecution('DEBUG', 'currLine ID: ', currLine.id);
            // QUESTI CONTI VENGONO PRESI DAL GL IMPACT E NON DALLA TRANSAZIONE
            /* La corrispondenza esiste tra gli ID DEL GL IMPACT e le LINE ID DELLA TRANSAZIONE:
                quindi devo verificare se l'id di ciascuna linea del GL esiste all'interno dell'array delle lineId della transazione.
                Se esiste allora so che il conto corrispondente alla linea va stornato e quindi lancio la funzione di storno.
            */
            /*
             if (lineeItem.indexOf(currLine.id) !== -1){
                 nlapiLogExecution('DEBUG', 'lineeItem.indexOf(i)', lineeItem.indexOf(currLine.id));
                 contoCorretto = contiNuovi[lineeItem.indexOf(currLine.id)];
             }
             */
            var conto = currLine.getAccountId();

            nlapiLogExecution('DEBUG', 'conto', conto);
            nlapiLogExecution('DEBUG', 'Amount GL', currLine.amount);
            nlapiLogExecution('DEBUG', 'INDICI ARRAY CONTI/AMOUNT: ',
                'account index: ' + item_expense_account.indexOf(conto) +
                '<br>amount index: ' + amount.indexOf(parseFloat(currLine.amount)));
            nlapiLogExecution('DEBUG', 'Array a iterazione ' + i + ':',
                'item_expense_account: ' + item_expense_account +
                '<br>amount: ' + amount + '<br>contiNuovi: ' + contiNuovi);

            // DOPPIA CONDIZIONE: sia sul conto che sull'amount
            if (item_expense_account.indexOf(conto) !== -1
                && amount.indexOf(parseFloat(currLine.amount)) !== -1
                && item_expense_account.indexOf(conto) === amount.indexOf(parseFloat(currLine.amount))) {
                nlapiLogExecution('DEBUG', 'lineeItem.indexOf(amount)', item_expense_account.indexOf(conto));
                contoCorretto = contiNuovi[item_expense_account.indexOf(conto)];
                // Elimino l'elemento da tutti gli array:
                delete contiNuovi[item_expense_account.indexOf(conto)];
                delete amount[item_expense_account.indexOf(conto)];
                delete item_expense_account[item_expense_account.indexOf(conto)];
            } else {
                nlapiLogExecution('DEBUG', 'CONDIZIONE SULLA LINEA NON VERIFICATA', 'non viene lanciata la funzione -stornaConti-');
            }
            // Fine delle casistiche: storno se il conto nuovo è diverso da 0
            if (contoCorretto !== 0) {
                nlapiLogExecution('DEBUG', 'contoCorretto', contoCorretto);
                // ESEGUO LA FUNZIONE DI STORNO:
                stornaConti(contoCorretto, i);
            }
        }
    } // FINE FUNZIONE CORREZIONE CONTI

    function noempty(val, nonull) {
        return ((val) ? val : nonull);
    }

    // Conto gli items:
    var lineCount = transactionRecord.getLineItemCount('item');
    nlapiLogExecution('DEBUG', 'N items:', lineCount);

    var contiNuovi = [];
    var contiVecchi = [];
    // var lineeItem = [];
    // var lineeUniqueItem = [];
    var item_expense_account = [];
    var amount = [];

    for (var rep = 1; rep <= lineCount; rep++) {
        // If the role is not sales rep, ignore it
        if (transactionRecord.getLineItemValue('item', 'custcolxxns_fdr_gpi_account', rep) != ''
            && transactionRecord.getLineItemValue('item', 'custcolxxns_fdr_gpi_account', rep) != null) {
            contiVecchi.push(transactionRecord.getLineItemValue('item', 'item', rep));
            contiNuovi.push(parseInt(transactionRecord.getLineItemValue('item', 'custcolxxns_fdr_gpi_account', rep)));
            // lineeItem.push(parseInt(transactionRecord.getLineItemValue('item', 'line', rep)));
            // lineeUniqueItem.push(parseInt(transactionRecord.getLineItemValue('item', 'lineuniquekey', rep)));
            item_expense_account.push(parseInt(transactionRecord.getLineItemValue('item', 'custcolxxns_item_expense_account', rep)));
            amount.push(parseFloat(transactionRecord.getLineItemValue('item', 'amount', rep)));
        }
    }

    nlapiLogExecution('DEBUG', 'arr_conti da stornare:', contiVecchi);
    nlapiLogExecution('DEBUG', 'arr_conti nuovi:', contiNuovi);
    // nlapiLogExecution('DEBUG', 'lineeItem:', lineeItem);
    // nlapiLogExecution('DEBUG', 'lineeUniqueItem:', lineeUniqueItem);
    nlapiLogExecution('DEBUG', ' array item_expense_account:', item_expense_account);
    nlapiLogExecution('DEBUG', ' array amount:', amount);
    // Attuo la modifica tu tutti i contiche si trovano nell'array:
    correzioneGL(contiNuovi, item_expense_account, amount); // ESECUZIONE EFFETTIVA



    // Controllo sulle Specific Book dopo aver creato le linee
    for (var i = 0; i < customLines.getCount(); i++) {
        var currLine = customLines.getLine(i);
        nlapiLogExecution('DEBUG', ' Check Specific Book - currLine:', currLine);

        var vendId = transactionRecord.getFieldValue('entity');
        var vendorSearch = nlapiSearchRecord("vendor", null,
            [
                ["internalid", "anyof", vendId]
            ],
            [
                new nlobjSearchColumn("representingsubsidiary")
            ]
        );
        if (vendorSearch.length > 1) {
            nlapiLogExecution('debug', 'ATTENZIONE!!!! esistono più vendor con lo stesso ID: ', vendorSearch.length);
        } else {
            // Estraggo il valore della representing subsidiary
            var rapSubsidiary = vendorSearch[0].getText('representingsubsidiary');
            nlapiLogExecution('debug', 'Representing Subsidiary del Vendor associato alla transazione:', rapSubsidiary);
        }
        // Estrazione record Type associato al segmento
        var cseg_record = 'customrecord_csegxxns_inter_ent';
        var customsegmentSearch = nlapiSearchRecord(cseg_record, null,
            [],
            [
                new nlobjSearchColumn("name"),
            ]
        );
        // Estraggo I valori della lista:
        var listCseg = [];
        for (var k = 0; k < customsegmentSearch.length; k++) {
            nlapiLogExecution('debug', 'elemento del cseg:', customsegmentSearch[k].getValue('name'));
            listCseg.push(customsegmentSearch[k].getValue('name'));
            if (rapSubsidiary === customsegmentSearch[i].getValue('name')) {
                // Aggiungo il campo Custom solo nei casi in cui la Rapresenting Subsidiary sia popolata
                currLine.setSegmentValueId('csegxxns_inter_ent', customsegmentSearch[k].id);
                nlapiLogExecution('debug', 'Trovo corrispondenza con un valore del cseg e associo il valore al segmento sul GL impact:',
                    customsegmentSearch[k].getValue('name'));
            }
        }

        // Se la linea del conto è di un book specifico significa che è un multibook e di conseguenza
        // non devo agire su uno specifico book ma su tutti quelli che sono stati settati (quindi anche i secondary book)
        // (un po' fumosa come logica ma va bene)
        if (currLine.isBookSpecific()) {
            currLine.setBookSpecific(false);
        }

    }
    // Fine controllo Specific Book
    /*
        for (var j = 0; j < standardLines.getCount(); j++) {
            var stdLine = standardLines.getLine(j);
            nlapiLogExecution('DEBUG', ' Check Specific Book - currLine:', JSON.stringify(stdLine));
            var vendId = transactionRecord.getFieldValue('entity');
            var vendorSearch = nlapiSearchRecord("vendor", null,
                [
                    ["internalid", "anyof", "16054"]
                ],
                [
                    new nlobjSearchColumn("representingsubsidiary")
                ]
            );
            if (vendorSearch.length > 1) {
                nlapiLogExecution('debug', 'ATTENZIONE!!!! esistono più vendor con lo stesso ID: ', vendorSearch.length);
            } else {
                // Estraggo il valore della representing subsidiary
                var rapSubsidiary = vendorSearch[0].getText('representingsubsidiary');
                nlapiLogExecution('debug', 'Representing Subsidiary del Vendor associato alla transazione:', rapSubsidiary);
            }
            // Estrazione record Type associato al segmento
            var cseg_record = 'customrecord_csegxxns_inter_ent';
            var customsegmentSearch = nlapiSearchRecord(cseg_record, null,
                [],
                [
                    new nlobjSearchColumn("name"),
                ]
            );
            // Estraggo I valori della lista:
            var listCseg = [];
            for (var k = 0; k < customsegmentSearch.length; k++) {
                nlapiLogExecution('debug', 'elemento delcseg:', customsegmentSearch[k].getValue('name'));
                listCseg.push(customsegmentSearch[i].getValue('name'));
                if (rapSubsidiary === customsegmentSearch[k].getValue('name')) {
                    // Aggiungo il campo Custom solo nei casi in cui la Rapresenting Subsidiary sia popolata
                    stdLine.setSegmentValueId('csegxxns_inter_ent', customsegmentSearch[k].id);
                    nlapiLogExecution('debug', 'Trovo corrispondenza con un valore del cseg e associo il valore al segmento sul GL impact:',
                        customsegmentSearch[k].getValue('name'));
                }
            }
    
        } // Fine assegnazione custome segment su standardlines
    */

    // LISTA CAMPI DEL GL IMPACT: 
    /*
    var line0 = standardLines.getLine(2);
    var acc = noempty(line0.getAccountId(), '').toString();
    var cls = noempty(line0.getClassId(), '').toString(); // BUSINESS LINE
    var loc = noempty(line0.getLocationId(), '').toString();
    var dep = noempty(line0.getDepartmentId(), '').toString(); // DEPARTMENT
    var key = acc + '|' + cls + '|' + loc + '|' + dep;
    nlapiLogExecution('DEBUG', 'standardLines: ', key);
    
        var newLine = customLines.addNewLine();
       newLine.setCreditAmount(standardLines.getLine(0).getCreditAmount());
       newLine.setAccountId(standardLines.getLine(0).getAccountId());
       newLine.setMemo("Payment catches both revenue and cash.");
       
       var newLine = customLines.addNewLine();
       newLine.setDebitAmount(standardLines.getLine(1).getDebitAmount());
       newLine.setAccountId(standardLines.getLine(1).getAccountId());
       newLine.setMemo("Payment catches both revenue and cash.");
    */

    /*
        ESEMPIO DI LINEA GL IMPACT:
        {
            amountDecimal: 141.9,
            departmentId: null,
            memo: "VAT",
            classId: null,
            locationId: null,
            subsidiaryId: 12,
            id: 5,
            taxType: "VAT",
            taxableAmount: "0",
            amount: "141.9",
            taxable: true,
            entityId: 8131,
            debitAmount: "141.9",
            posting: false,
            accountId: 211,
            creditAmount: "0",
            taxAmount: "141.9",
            taxItemId: 75
         }
    */
}