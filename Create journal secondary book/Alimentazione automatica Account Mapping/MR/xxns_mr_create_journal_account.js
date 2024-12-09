/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/log', 'N/task', 'N/record', 'N/runtime', 'N/search', './SS_MODULE_DWH', 'N/email'],
    /**
   * @param{log} log
   * @param{record} record
   * @param{runtime} runtime
   * @param{search} search
   * @param{task} task
   */
    (log, task, record, runtime, search, ss_module, email) => {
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

        const getInputData = (inputContext) => {

            var scriptObj = runtime.getCurrentScript();

            var custscript_xxns_conto_principale = JSON.parse(scriptObj.getParameter({
                name: "custscript_xxns_conto_principale"
            }));
            log.debug("custscript_xxns_conto_principale", custscript_xxns_conto_principale)

            // //load data from parameters, parametro che contiene l'id del record e la batch id
            // var custscript_xxns_conto_precedente = JSON.parse(scriptObj.getParameter({
            //     name: "custscript_xxns_conto_precedente"
            // }));

            // log.debug("custscript_xxns_conto_precedente", custscript_xxns_conto_precedente)

            // carico ss di testata
            var savedSearchHeaders = search.load({
                id: 'customsearch_secondary_change_map_header',
            })

            // creazione filtri sulla ss di testata
            var filters = savedSearchHeaders.filters;

            filters.push(
                search.createFilter({
                    name: 'internalid',
                    join: 'account',
                    operator: 'anyof',
                    values: custscript_xxns_conto_principale
                })
            )

            savedSearchHeaders.filters = filters;

            //count records di testata
            var searchResultCount = savedSearchHeaders.runPaged().count;
            // log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non sono presenti nuovi dati nella saved search")
            }

            var arrHeadersConFiltri = ss_module.ssResults('customsearch_secondary_change_map_header', filters);

            return arrHeadersConFiltri;
        }

        /**
         * Defines the function that is executed when the map entry point is triggered. This entry point is triggered automatically
         * when the associated getInputData stage is complete. This function is applied to each key-value pair in the provided
         * context.
         * @param {Object} mapContext - Data collection containing the key-value pairs to process in the map stage. This parameter
         *     is provided automatically based on the results of the getInputData stage.
         * @param {Iterator} mapContext.errors - Serialized errors that were thrown during previous attempts to execute the map
         *     function on the current key-value pair
         * @param {number} mapContext.executionNo - Number of times the map function has been executed on the current key-value
         *     pair
         * @param {boolean} mapContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {string} mapContext.key - Key to be processed during the map stage
         * @param {string} mapContext.value - Value to be processed during the map stage
         * @since 2015.2
         */


        const map = (mapContext) => {
            log.debug("sono nel map delle scritture non mappabili")
            log.debug("mapContext.key", mapContext.key);
            log.debug("mapContext.value", mapContext.value);

            var scriptObj = runtime.getCurrentScript();

            var custscript_xxns_conto_principale_map = JSON.parse(scriptObj.getParameter({
                name: "custscript_xxns_conto_principale"
            }));

            //load data from parameters, parametro che contiene l'id del record e la batch id
            var custscript_xxns_conto_precedente_map = JSON.parse(scriptObj.getParameter({
                name: "custscript_xxns_conto_precedente"
            }));

            var custscript_xxns_conto_attuale_map = JSON.parse(scriptObj.getParameter({
                name: "custscript_xxns_conto_attuale"
            }));

            log.debug("custscript_xxns_conto_precedente_map", custscript_xxns_conto_precedente_map)
            log.debug("custscript_xxns_conto_attuale_map", custscript_xxns_conto_attuale_map)

            var testata = JSON.parse(mapContext.value);

            log.debug("testata", testata);

            var savedSearchLines = search.load({
                id: 'customsearch_secondary_change_map_lines',
            })

            log.debug("subsidiary", testata[0].value)
            log.debug("trandate", testata[1].value)

            var datiTestata = {
                "subsidiary": testata[0].value,
                "trandate": testata[1].value
            }

            var datiTestataLength = Object.keys(datiTestata).length;

            // creazione filtri sulla ss di linea
            var filters = savedSearchLines.filters;

            filters.push(
                search.createFilter({
                    name: 'internalid',
                    join: 'account',
                    operator: 'anyof',
                    values: custscript_xxns_conto_principale_map
                })
            )

            savedSearchLines.filters = filters;

            var searchResultCountLines = savedSearchLines.runPaged().count;
            log.debug("Record presenti: ", searchResultCountLines);
            if (searchResultCountLines == 0) {
                log.debug("Non sono presenti nuovi dati in staging")
            }

            var arrLinesConFiltri = ss_module.ssResults('customsearch_secondary_change_map_lines', filters);
            log.debug("arrLinesConFiltri", arrLinesConFiltri)
            try {
                var lineeinclude = []
                //contiene gli id delle gl interface di lineeinclude
                var id_linee_include = []
                for (var y = 0; y < arrLinesConFiltri.length; y++) {
                    var iid = "";
                    var filtroCheck = 0;
                    for (var z = 0; z < arrLinesConFiltri[y].length; z++) {
                        // if (arrLinesConFiltri[y][z].label.includes("custbody_xxns_riferimento_transazione")) {
                        //     iid = arrLinesConFiltri[y][z].value
                        // }
                        if (arrLinesConFiltri[y][z].name in datiTestata) {
                            if (arrLinesConFiltri[y][z].value == datiTestata[arrLinesConFiltri[y][z].name]) {
                                filtroCheck = filtroCheck + 1;
                            }
                        }
                    }
                    if (filtroCheck == datiTestataLength) {
                        lineeinclude.push(arrLinesConFiltri[y])
                        id_linee_include.push(iid)
                    }
                }
            } catch (e) { log.debug(e.title, e.message) }

            // log.debug("lineeinclude", lineeinclude);
            // log.debug("id_linee_include", id_linee_include);
            // log.debug("id_linee_include", id_linee_include.length);

            // creo il record per creare la fattura
            var rec_journal_secondary = record.create({
                type: "journalentry",
                isDynamic: true,
                defaultValues: {
                    bookje: 'T' // Setting bookje parameter to T makes the journal book specific.
                }
            });
            rec_journal_secondary.setValue({
                fieldId: 'accountingbook',
                value: 2
            });
            rec_journal_secondary.setValue({
                fieldId: 'memo',
                value: "Giroconto per variazione conto consolidato"
            });
            try {
                // ciclo le testate e setto i campi di testata
                for (var z = 0; z < testata.length; z++) {
                    if (testata[z].label === 'trandate' && testata[z].value != '- None -') {
                        var dataOdierna = new Date();
                        rec_journal_secondary.setValue({
                            fieldId: 'trandate',
                            value: dataOdierna
                        })
                    }
                    else if (testata[z].value != '- None -') {
                        rec_journal_secondary.setValue({
                            fieldId: testata[z].label,
                            value: testata[z].value
                        });
                    }
                }
            } catch (e) { log.debug(e.title, e.message) }
            try {
                for (var x = 0; x < lineeinclude.length; x++) {
                    var lineNum = rec_journal_secondary.selectNewLine({
                        sublistId: 'line'
                    });
                    for (var xy = 0; xy < lineeinclude[0].length; xy++) {
                        if (lineeinclude[x][xy].label === 'amount') {
                            var amount = parseFloat(lineeinclude[x][2].value);
                            log.debug("parseFloat(amount)", parseFloat(amount))
                            if (parseFloat(amount) < 0) {
                                log.debug("sono in amount minore di zero")
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'debit',
                                    value: Math.abs(amount)  // Usa il valore assoluto dell'importo
                                });
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'account',
                                    value: custscript_xxns_conto_precedente_map
                                });
                            }
                            else if (parseFloat(amount) > 0) {
                                log.debug("sono in amount maggiore di zero")
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'credit',
                                    value: Math.abs(amount)
                                });
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'account',
                                    value: custscript_xxns_conto_precedente_map
                                });
                            }
                        }
                        else if (lineeinclude[x][xy].value != '- None -') {
                            rec_journal_secondary.setCurrentSublistValue({
                                sublistId: 'line',
                                fieldId: lineeinclude[x][xy].label,
                                value: lineeinclude[x][xy].value
                            });
                        }
                        // log.debug("lineeinclude[x][xy].label", lineeinclude[x][xy].label)
                        // log.debug("lineeinclude[x][xy].value", lineeinclude[x][xy].value)
                    }
                    rec_journal_secondary.commitLine({
                        sublistId: 'line'
                    });
                    for (var xy = 0; xy < lineeinclude[0].length; xy++) {
                        if (lineeinclude[x][xy].label === 'amount') {
                            var amount = parseFloat(lineeinclude[x][2].value);
                            if (parseFloat(amount) < 0) {
                                log.debug("sono in amount minore di zero")
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'credit',
                                    value: Math.abs(amount)
                                });
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'account',
                                    value: custscript_xxns_conto_attuale_map
                                });
                            }
                            else if (parseFloat(amount) > 0) {
                                log.debug("sono in amount maggiore di zero")
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'debit',
                                    value: Math.abs(amount)
                                });
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: 'account',
                                    value: custscript_xxns_conto_attuale_map
                                });
                            }
                        }
                        else if (lineeinclude[x][xy].value != '- None -') {
                            rec_journal_secondary.setCurrentSublistValue({
                                sublistId: 'line',
                                fieldId: lineeinclude[x][xy].label,
                                value: lineeinclude[x][xy].value
                            });
                        }
                    }
                    rec_journal_secondary.commitLine({
                        sublistId: 'line'
                    });
                }
                log.debug("fine ciclo")
                var idjournal_secondary = rec_journal_secondary.save({
                    enableSourcing: true,
                    ignoreMandatoryFields: true
                });
                log.debug("Ho creato la scrittura con id: ", idjournal_secondary)
            } catch (e) { log.debug(e.title, e.message) }
        }

        /**
         * Defines the function that is executed when the reduce entry point is triggered. This entry point is triggered
         * automatically when the associated map stage is complete. This function is applied to each group in the provided context.
         * @param {Object} reduceContext - Data collection containing the groups to process in the reduce stage. This parameter is
         *     provided automatically based on the results of the map stage.
         * @param {Iterator} reduceContext.errors - Serialized errors that were thrown during previous attempts to execute the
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
         * Defines the function that is executed when the summarize entry point is triggered. This entry point is triggered
         * automatically when the associated reduce stage is complete. This function is applied to the entire result set.
         * @param {Object} summaryContext - Statistics about the execution of a map/reduce script
         * @param {number} summaryContext.concurrency - Maximum concurrency number when executing parallel tasks for the map/reduce
         *     script
         * @param {Date} summaryContext.dateCreated - The date and time when the map/reduce script began running
         * @param {boolean} summaryContext.isRestarted - Indicates whether the current invocation of this function is the first
         *     invocation (if true, the current invocation is not the first invocation and this function has been restarted)
         * @param {Iterator} summaryContext.output - Serialized keys and values that were saved as output during the reduce stage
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
            var scriptObj = runtime.getCurrentScript();

            //load data from parameters, parametro che contiene l'id del record e la batch id
            var custscript_xxns_conto_principale = JSON.parse(scriptObj.getParameter({
                name: "custscript_xxns_conto_principale"
            }));

            log.debug("custscript_xxns_conto_principale", custscript_xxns_conto_principale)

            var mrTask = task.create({
                taskType: task.TaskType.MAP_REDUCE,
                scriptId: "customscript_xxns_delete_account_mapping",
                deploymentId: "customdeploy_xxns_delete_account_mapping"
            });
            //add batch id to map reduce params
            mrTask.params = {
                "custscript_xxns_internal_id_modify": custscript_xxns_conto_principale
            };
            // Submit the map/reduce task
            var mrTaskId = mrTask.submit();
            log.debug("mrTaskId", mrTaskId);

            log.debug('Summary Time', 'Total Seconds: ' + summary.seconds);
            log.debug('Summary Usage', 'Total Usage: ' + summary.usage);
            log.debug('Summary Yields', 'Total Yields: ' + summary.yields);

            log.debug('Input Summary: ', JSON.stringify(summary.inputSummary));
            log.debug('Map Summary: ', JSON.stringify(summary.mapSummary));
            log.debug('Reduce Summary: ', JSON.stringify(summary.reduceSummary));
            try {
                // sendEmail(summary, runtime, log, email);
            } catch (e) { log.debug(e.title, e.message) }
        }

        function sendEmail(summary, runtime, log, email) {
            try {
                const user = runtime.getCurrentUser();
                const user_id = user.id;
                const recipient = user.email;

                // create the email body:
                const emailBody = 'Le scritture sul secondary book riguardanti i conti non mappabili sono state sincronizzate corettamente';

                // TODO: add error handling in stages (input, map, reduce)

                // send the email:

                email.send({
                    author: user_id, // -5 is the internal ID of the System Administrator user
                    recipients: recipient,
                    subject: 'Map/Reduce Script Results',
                    body: emailBody,
                });
            } catch (error) {
                log.debug('error', error);
            }
            log.debug('email sent');
        }

        return { getInputData, map, reduce, summarize }

    });
