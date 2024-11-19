/**
 * @NApiVersion 2.x
 * @NScriptType UserEventScript
 */
define(['N/record', 'N/log'], function (record, log) {
    function afterSubmit(context) {
        if (context.type === context.UserEventType.CREATE) {
            var newRecord = context.newRecord;
            var lineCount = newRecord.getLineCount({ sublistId: 'item' });

            for (var i = 0; i < lineCount; i++) {
                var itemId = newRecord.getSublistValue({
                    sublistId: 'item',
                    fieldId: 'item',
                    line: i
                });

                // Load the item record to get the item type
                var itemRecord = record.load({
                    type: "noninventoryitem",
                    id: itemId
                });

                var itemType = itemRecord.getValue({ fieldId: 'itemtype' });
                var quantity = newRecord.getSublistValue({
                    sublistId: 'item',
                    fieldId: 'quantity',
                    line: i
                });

                if (itemType === 'NonInvtPart') {
                    for (var j = 0; j < quantity; j++) {
                        var inventoryRecord = record.create({
                            type: 'customrecord_xxns_inventory'
                        });

                        // Set the item ID in the custom record
                        inventoryRecord.setValue({
                            fieldId: 'custrecord_xxns_inventory_name',
                            value: itemId
                        });

                        var recordId = inventoryRecord.save();
                        log.debug('Record created', 'ID: ' + recordId);
                    }
                }
            }
        }
    }

    return {
        afterSubmit: afterSubmit
    };
});
