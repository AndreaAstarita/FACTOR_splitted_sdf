/**
 * @NApiVersion 2.x
 * @NScriptType UserEventScript
 */
define(['N/record', 'N/log'], function(record, log) {
    function afterSubmit(context) {
        if (context.type !== context.UserEventType.CREATE) return;

        var newRecord = context.newRecord;
        var lineCount = newRecord.getLineCount({ sublistId: 'item' });

        for (var i = 0; i < lineCount; i++) {
            var itemType = newRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'itemtype',
                line: i
            });

            var quantity = newRecord.getSublistValue({
                sublistId: 'item',
                fieldId: 'quantity',
                line: i
            });

            if (itemType === 'NonInvtPart') {
                var itemId = newRecord.getSublistValue({
                    sublistId: 'item',
                    fieldId: 'item',
                    line: i
                });

                for (var j = 0; j < quantity; j++) {
                    var inventoryRecord = record.create({
                        type: 'customrecord_xxns_inventory'
                    });

                    // Valorizza il campo con l'ID dell'articolo
                    inventoryRecord.setValue({
                        fieldId: 'custrecord_xxns_inventory_name',
                        value: itemId
                    });

                    var recordId = inventoryRecord.save();
                    log.debug('Record creato', 'ID: ' + recordId);
                }
            }
        }
    }

    return {
        afterSubmit: afterSubmit
    };
});
