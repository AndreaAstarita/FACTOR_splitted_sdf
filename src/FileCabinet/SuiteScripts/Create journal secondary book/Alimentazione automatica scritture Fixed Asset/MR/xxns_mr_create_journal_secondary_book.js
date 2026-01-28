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
    (log, task, record, runtime, search, ss_module_dwh, email) => {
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

            // carico ss di testata
            var savedSearchHeaders = search.load({
                id: 'customsearchmultibookaccountingtransa_10',
            })

            // creazione filtri sulla ss di testata
            var filters = savedSearchHeaders.filters;

            savedSearchHeaders.filters = filters;

            //count records di testata
            var searchResultCount = savedSearchHeaders.runPaged().count;
            // log.debug("Record presenti: ", searchResultCount);
            if (searchResultCount == 0) {
                log.debug("Non sono presenti nuovi dati nella saved search")
            }

            var arrHeadersConFiltri = ss_module_dwh.ssResults('customsearchmultibookaccountingtransa_10', filters);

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
            log.debug("mapContext.key", mapContext.key);
            log.debug("mapContext.value", mapContext.value);

            var testata = JSON.parse(mapContext.value);

            log.debug("testata", testata);

            var savedSearchLines = search.load({
                id: 'customsearchmultibookaccountingtransac_2',
            })

            var datiTestata = {
                "internalid": testata[0].value,
                "subsidiary": testata[1].value,
                "trandate": testata[2].value,
                // "memomain": testata[3].value
            }

            var datiTestataLength = Object.keys(datiTestata).length;

            // creazione filtri sulla ss di linea
            var filters = savedSearchLines.filters;

            savedSearchLines.filters = filters;

            var searchResultCountLines = savedSearchLines.runPaged().count;
            log.debug("Record presenti: ", searchResultCountLines);
            if (searchResultCountLines == 0) {
                log.debug("Non sono presenti nuovi dati in staging")
            }

            var arrLinesConFiltri = ss_module_dwh.ssResults('customsearchmultibookaccountingtransac_2', filters);
            log.debug("arrLinesConFiltri", arrLinesConFiltri)
            try {
                var lineeinclude = []
                //contiene gli id delle gl interface di lineeinclude
                var id_linee_include = []
                for (var y = 0; y < arrLinesConFiltri.length; y++) {
                    var iid = "";
                    var filtroCheck = 0;
                    for (var z = 0; z < arrLinesConFiltri[y].length; z++) {
                        if (arrLinesConFiltri[y][z].label.includes("custbody_xxns_rif_prm_book")) {
                            iid = arrLinesConFiltri[y][z].value
                        }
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
            // var isfromamortization = testata[4].value;
            // if (isfromamortization == 'T') {
            //     isfromamortization == true
            // } else {
            //     isfromamortization == false
            // }
            // log.debug("isfromamortization", isfromamortization)
            // rec_journal_secondary.setValue({
            //     fieldId: 'isfromamortization',
            //     value: isfromamortization
            // });
            rec_journal_secondary.setValue({
                fieldId: 'accountingbook',
                value: 2
            });
            // rec_journal_secondary.setValue({
            //     fieldId: 'currency',
            //     value: 1
            // });
            try {
                // ciclo le testate e setto i campi di testata
                for (var z = 0; z < testata.length; z++) {
                    if (testata[z].label === 'trandate' && testata[z].value != '- None -') {
                        var dateString_trandate = testata[z].value;
                        var dateParts_trandate = dateString_trandate.split("/");
                        var datefinal_trandate = new Date(dateParts_trandate[2], dateParts_trandate[1] - 1, dateParts_trandate[0]);
                        rec_journal_secondary.setValue({
                            fieldId: 'trandate',
                            value: datefinal_trandate
                        })
                        // rec_journal_secondary.setValue({
                        //     fieldId: "custbody_xxns_flag_sincronizzazione",
                        //     value: true
                        // });
                    }
                    else if (testata[z].label === 'reversaldate' && testata[z].value != '- None -' && testata[z].value != null && testata[z].value != '') {
                        var dateString_reversaldate = testata[z].value;
                        var dateParts_reversaldate = dateString_reversaldate.split("/");
                        var datefinal_reversaldate = new Date(dateParts_reversaldate[2], dateParts_reversaldate[1] - 1, dateParts_reversaldate[0]);
                        rec_journal_secondary.setValue({
                            fieldId: 'reversaldate',
                            value: datefinal_reversaldate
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
                        if (lineeinclude[x][xy].label === 'account' && lineeinclude[x][xy].value != '- None -') {
                            var id_account_primary = lineeinclude[x][xy].value;
                            // log.debug("id_account_primary", id_account_primary)
                            var destinationSearchObj = search.create({
                                type: "account",
                                filters:
                                    [
                                        ["internalid", "anyof", id_account_primary]
                                    ],
                                columns:
                                    [
                                        search.createColumn({
                                            name: "custrecord_xxns_destination_account"
                                        })
                                    ]
                            });
                            destinationSearchObj.run().each(function (result) {
                                var destinationaccount = result.getValue({
                                    name: "custrecord_xxns_destination_account",
                                })
                                rec_journal_secondary.setCurrentSublistValue({
                                    sublistId: 'line',
                                    fieldId: "account",
                                    value: destinationaccount
                                });
                            })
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
                }
                log.debug("fine ciclo")
                var idjournal_secondary = rec_journal_secondary.save({
                    enableSourcing: true,
                    ignoreMandatoryFields: true
                });
                log.debug("Ho creato la scrittura con id: ", idjournal_secondary)
            } catch (e) { log.debug(e.title, e.message) }
            try {
                if (idjournal_secondary != null) {
                    var internalid_primary = testata[0].value
                    var rec_primary = record.load({
                        type: "JournalEntry",
                        id: internalid_primary,
                        isDynamic: true,
                    });
                    rec_primary.setValue({
                        fieldId: 'custbody_xxns_rif_sec_book',
                        value: idjournal_secondary
                    })
                    rec_primary.setValue({
                        fieldId: "custbody_xxns_flag_sincronizzazione",
                        value: false
                    });
                    var id_primary = rec_primary.save({
                        enableSourcing: true,
                        ignoreMandatoryFields: true
                    });
                }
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
            // var scriptObj = runtime.getCurrentScript();
            // var type_map = scriptObj.getParameter({
            // name: "custscript_xxns_type_create"
            // });
            // if (type_map != "modify") {
            // var mrTask = task.create({
            //     taskType: task.TaskType.MAP_REDUCE,
            //     scriptId: "customscript_xxns_delete_secondary_book",
            //     deploymentId: "customdeploy_xxns_delete_secondary_book"
            // });

            // var mrTaskId = mrTask.submit();
            // log.debug("mrTaskId", mrTaskId);
            // }

            log.debug('Summary Time', 'Total Seconds: ' + summary.seconds);
            log.debug('Summary Usage', 'Total Usage: ' + summary.usage);
            log.debug('Summary Yields', 'Total Yields: ' + summary.yields);

            log.debug('Input Summary: ', JSON.stringify(summary.inputSummary));
            log.debug('Map Summary: ', JSON.stringify(summary.mapSummary));
            log.debug('Reduce Summary: ', JSON.stringify(summary.reduceSummary));
            try {
                sendEmail(summary, runtime, log, email);
            } catch (e) { log.debug(e.title, e.message) }
        }

        function sendEmail(summary, runtime, log, email) {
            try {
                const user = runtime.getCurrentUser();
                const user_id = user.id;
                const recipient = user.email;

                // create the email body:
                const emailBody = 'Le scritture sul secondary book riguardanti FAM sono state sincronizzate corettamente';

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
