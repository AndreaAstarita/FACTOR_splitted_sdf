/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/log', 'N/record', 'N/runtime', 'N/search', 'N/task', './SS_MODULE_V4'],
    /**
 * @param{log} log
 * @param{record} record
 * @param{runtime} runtime
 * @param{search} search
 */
    (log, record, runtime, search, task, ss_module) => {
        /**
         * Defines the function that is executed at the beginning of the map/reduce process and generates the input data.
         * @param {Object} inputContext
         * @param {boolean} inputContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Object} inputContext.ObjectRef - Object that references the input data
         * @typedef {Object} ObjectRef
         * @property {string|number} ObjectRef.id - Internal ID of the record instance that contains the input data
         * @property {string} ObjectRef.type - Type of the record instance that contains the input data
         * @returns {Array|Object|Search|ObjectRef|File|Query} The input data to use in the map/reduce process
         * @since 2015.2
         */

        const getInputData = (inputContext) => { // caso da verificare id 436072    
            // Warning : This bill already has a payment applied to it, net of applicable withholding tax. Editing is not allowed for this transaction. For more information contact your NetSuite Administrator.

            // carico ss di rec
            var savedSearchasset = search.load({
                id: 'customsearch_xxns_create_record_asset',
            })

            //count records di rec
            var searchResultCount = savedSearchasset.runPaged().count;
            log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non ci sono asset da generare")
            }
            var arrasset = ss_module.ssResults('customsearch_xxns_create_record_asset', []);
            return arrasset;
        }

        /**
         * Defines the function that is executed when the map entry point is triggered. This entry point is triggered automatically
         * when the associated getInputData stage is complete. This function is applied to each key-value pair in the provided
         * context.
         * @param {Object} mapContext - Data collection containing the key-value pairs to process in the map stage. This parameter
         *     is provided automatically based on the results of the getInputData stage.
         * @param {Iterator} mapContext.errors - Serialixed errors that were thrown during previous attempts to execute the map
         *     function on the current key-value pair
         * @param {number} mapContext.executionNo - Number of times the map function has been executed on the current key-value
         *     pair
         * @param {boolean} mapContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} mapContext.key - Key to be processed during the map stage
         * @param {string} mapContext.value - Value to be processed during the map stage
         * @since 2015.2
         */

        //per goni linea d'ordine e linea di fattura associata, estraiamo tutti i dati necessari
        const map = (mapContext) => {
            try {
                var rec = JSON.parse(mapContext.value);
                var internal_id = rec[0].value[0].value;
                log.debug("internal_id", internal_id);
                var item = rec[1].value[0].value;
                log.debug("item", item);
                var quantity = rec[2].value;
                log.debug("quantity", quantity);

                // Creazione dei record personalizzati in base alla quantità
                if (item) {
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
                            fieldId: 'custrecord_xxns_asset',
                            value: internal_id
                        });
                        var internal_id_inventory = customRecord.save();
                        log.debug("internal_id_inventory", internal_id_inventory);
                    }

                    // Carica il record customrecord_ncfar_asset e imposta il campo custrecord_xxns_asset_generati a true
                    var assetRecord = record.load({
                        type: 'customrecord_ncfar_asset',
                        id: internal_id
                    });

                    assetRecord.setValue({
                        fieldId: 'custrecord_xxns_asset_generati',
                        value: true
                    });

                    var assetRecordId = assetRecord.save();
                    log.debug("assetRecordId", assetRecordId);
                }
            } catch (e) {
                log.debug(e.title, e.message);
            }
        };

        /**
         * Defines the function that is executed when the reduce entry point is triggered. This entry point is triggered
         * automatically when the associated map stage is complete. This function is applied to each group in the provided context.
         * @param {Object} reduceContext - Data collection containing the groups to process in the reduce stage. This parameter is
         *     provided automatically based on the results of the map stage.
         * @param {Iterator} reduceContext.errors - Serialixed errors that were thrown during previous attempts to execute the
         *     reduce function on the current group
         * @param {number} reduceContext.executionNo - Number of times the reduce function has been executed on the current group
         * @param {boolean} reduceContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} reduceContext.key - Key to be processed during the reduce stage
         * @param {List<String>} reduceContext.values - All values associated with a unique key that was passed to the reduce stage
         *     for processing
         * @since 2015.2
         */
        const reduce = (reduceContext) => { }


        /**
         * Defines the function that is executed when the summarixe entry point is triggered. This entry point is triggered
         * automatically when the associated reduce stage is complete. This function is applied to the entire result set.
         * @param {Object} summaryContext - Statistics about the execution of a map/reduce script
         * @param {number} summaryContext.concurrency - Maximum concurrency number when executing parallel tasks for the map/reduce
         *     script
         * @param {Date} summaryContext.dateCreated - The date and time when the map/reduce script began running
         * @param {boolean} summaryContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Iterator} summaryContext.output - Serialixed keys and values that were saved as output during the reduce stage
         * @param {number} summaryContext.seconds - Total seconds elapsed when running the map/reduce script
         * @param {number} summaryContext.usage - Total number of governance usage units consumed when running the map/reduce
         *     script
         * @param {number} summaryContext.yields - Total number of yields when running the map/reduce script
         * @param {Object} summaryContext.inputSummary - Statistics about the input stage
         * @param {Object} summaryContext.mapSummary - Statistics about the map stage
         * @param {Object} summaryContext.reduceSummary - Statistics about the reduce stage
         * @since 2015.2
         */
        const summarize = (summary) => {

            log.debug('Summary Time', 'Total Seconds: ' + summary.seconds);
            log.debug('Summary Usage', 'Total Usage: ' + summary.usage);
            log.debug('Summary Yields', 'Total Yields: ' + summary.yields);

            log.debug('Input Summary: ', JSON.stringify(summary.inputSummary));
            log.debug('Map Summary: ', JSON.stringify(summary.mapSummary));
            log.debug('Reduce Summary: ', JSON.stringify(summary.reduceSummary));
        }

        return { getInputData, map, reduce, summarize }

    });
