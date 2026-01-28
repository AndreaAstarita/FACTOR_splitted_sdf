/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */
define(['N/record', 'N/log'], function (record, log) {
    function afterSubmit(context) {
        // Verifica se l'evento è una creazione
        if (context.type !== context.UserEventType.CREATE) {
            log.debug('Esco perchè non è una creazione');
            return;
        }

        var newRecord = context.newRecord;
        var internalid_bill = newRecord.id;
        log.debug('internalid_bill', internalid_bill);
        var lineCount = newRecord.getLineCount({ sublistId: 'item' });

        for (var i = 0; i < lineCount; i++) {
            var account = newRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'custcolxxns_item_expense_account',
                line: i
            });
            log.debug('account', account);

            if (account == 1083) {
                var quantity = newRecord.getSublistValue({
                    sublistId: 'item',
                    fieldId: 'quantity',
                    line: i
                });
                log.debug("quantity", quantity)
                var item = newRecord.getSublistValue({
                    sublistId: 'item',
                    fieldId: 'item',
                    line: i
                });
                log.debug("item", item)
                for (var j = 0; j < quantity; j++) {
                    var customRecord = record.create({
                        type: 'customrecord_xxns_inventory'
                    });
                    // Aggiungi qui i campi necessari per il tuo record personalizzato
                    customRecord.setValue({
                        fieldId: 'custrecord_xxns_inventory_name',
                        value: item
                    });
                    customRecord.setValue({
                        fieldId: 'custrecord_xxns_parent_transaction',
                        value: internalid_bill
                    });
                    var internal_id_inventory = customRecord.save();
                    log.debug("internal_id_inventory", internal_id_inventory)
                }
            }
        }
    }

    return {
        afterSubmit: afterSubmit
    };
});