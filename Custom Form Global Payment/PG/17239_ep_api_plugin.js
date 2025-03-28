/**
 * Copyright (c) 2023, Oracle and/or its affiliates. All rights reserved.
 * otherwise make available this code.
 *
 * @author syadav
 * @NApiVersion 2.1
 * @NScriptType plugintypeimpl
 * @NModuleScope Public
 */


define(['../src/lib/15862_LocalizationApi_Wrapper',
        '../src/lib/wrapper/9997_NsWrapperError',
        '../src/app/paymentselection/lib/17239_PaymentSelection_Service',
        '../src/app/12474_ep_license_checker',
        '../src/lib/translation/7716_translationWrapper_ss2',

], function (templateCreator, error, paymentSelectionService, licenseChecker, translationWrapper) {




        /**
         * Returns an EP payment selection form object.
         * @param {Object} params
         *
         * */
        function getEPForm(params) {
                return new EPPaymentSelectionForm(params);
        }


        /**
         * Prepare the Payment Selection Form based on params
         * @param {*} params
         */
        function EPPaymentSelectionForm(params) {

                var MSGS = translationWrapper.getTranslation(translationWrapper.PAGE.EP_API_STRINGS);
                var names = MSGS.names;


                var TEXT = 'text';
                var MULTISELECT = 'multiselect';
                var SELECT = 'select';
                var CHECKBOX = 'checkbox';
                var LONGTEXT = 'longtext';
                var CURRENCY = 'currency';
                var INTEGER = 'integer';
                var DATE = 'date';
                var BOOLEAN = 'boolean'
                var DD = 'dd';
                var EFT = 'eft';
                var CR = 'cr';
                var PP = 'pp'

                var paymentType = '';
                var isGlobalPayment = false;

                var buildFormParam = {};
                buildFormParam.paymentType = paymentType;
                buildFormParam.isGlobalPayment = isGlobalPayment;
                buildFormParam.isCustomSuitelet = true;
                buildFormParam.CustomSearchFilters = {}; // Custom filter will be created and added to existing search filters group.
                buildFormParam.CustomTransactionFilterFields = {}; //If new group is to be created for the custom Filters added
                buildFormParam.CustomTransactionFilters = {}; //Filter to be added to the form (CustomSearchFilters & CustomTransactionFilterFields both are included in this)
                buildFormParam.CustomTransactionColumns = {};
                buildFormParam.CustomFields = { 'custpage_2663_custom_flds_transfilters': {}, 'custpage_2663_remove_flds_transfilters': {}, 'custpage_2663_remove_flds_trans': {} };//Holds the fitlers and fields to be removed along with the custom filters.


                var epFormObject = {};



                var transfilters = [];
                var transfilterstoremove = [];
                var transfieldstoremove = [];

                var typeValidValuesFilter = ['text', 'select', 'integer', 'date', 'currency', 'longtext', 'checkbox', 'multiselect'];
                var displayTypeValidValuesFilter = ['hidden', 'inline', 'normal', 'disabled'];

                var typeValidValuesColumn = ['text', 'integer', 'date', 'currency'];
                var displayTypeValidValuesColumn = ['hidden', 'normal'];

                //Should not be hardcoded, rather customizable via preferences so that customers are aware of this data.
                var filtersThatCanBeRemoved = ['custpage_2663_transtype', 'custpage_2663_date_from', 'custpage_2663_date_to', 'custpage_2663_customer', 'custpage_2663_vendor', 'custpage_2663_partner', 'custpage_2663_employee'];
                var fieldsThatCanBeRemoved = ['custpage_2663_aggregate', 'custpage_2663_agg_method', 'custpage_15529_aggregate', 'custpage_15529_agg_method'];

                var tOrF = ['T', 'F'];
                var trueOrFalse = [true, false];

                //Use this function to call the pageBuilder.buildPage function
                function getForm() {
                        return epFormObject;
                }

                /**
                 * Add a filter to the suitelet.
                 *
                 * @param position
                 * @param reference
                 * @param type
                 * @param label
                 * @param displayType
                 * @param defaultValue
                 * @param helpText
                 * @param source
                 * @param maxLength
                 */
                function addFilter(position, reference, type, label, displayType, defaultValue, helpText, source, maxLength) {

                        if (position !== undefined && reference && type && label) {
                                var id = 'custpage_2663_' + reference;

                                if (trueOrFalse.indexOf(position) < 0) {
                                        throw error.create({
                                                name: names.FilterErrors.InvalidPosition,
                                                message: MSGS[names.FilterErrors.InvalidPosition],
                                                notifyOff: true
                                        });
                                } else if (typeValidValuesFilter.indexOf(type) < 0) {
                                        throw error.create({
                                                name: names.FilterErrors.InvalidType,
                                                message: MSGS[names.FilterErrors.InvalidType],
                                                notifyOff: true
                                        });
                                } else if (displayType && displayTypeValidValuesFilter.indexOf(displayType) < 0) {
                                        throw error.create({
                                                name: names.FilterErrors.InvalidDisplayType,
                                                message: MSGS[names.FilterErrors.InvalidDisplayType],
                                                notifyOff: true
                                        });
                                } else if (type == CHECKBOX && defaultValue && tOrF.indexOf(defaultValue) < 0) {
                                        throw error.create({
                                                name: names.FilterErrors.InvalidDefaultValue,
                                                message: MSGS[names.FilterErrors.InvalidDefaultValue],
                                                notifyOff: true
                                        });
                                } else if (maxLength && isNaN(parseInt(maxLength))) {
                                        throw error.create({
                                                name: names.FilterErrors.InvalidMaxLength,
                                                message: MSGS[names.FilterErrors.InvalidMaxLength],
                                                notifyOff: true
                                        });
                                } else {

                                        if (position) {
                                                buildFormParam.CustomSearchFilters[id] = {
                                                        id: id,
                                                        type: type,
                                                        label: label,
                                                        displayType: displayType || '',
                                                        defaultValue: defaultValue || '',
                                                        help: helpText || '',
                                                        source: source || '',
                                                        maxLength: maxLength || ''
                                                };
                                        } else {
                                                buildFormParam.CustomTransactionFilterFields[id] = {
                                                        id: id,
                                                        type: type,
                                                        label: label,
                                                        displayType: displayType || '',
                                                        defaultValue: defaultValue || '',
                                                        help: helpText || '',
                                                        source: source || '',
                                                        maxLength: maxLength || ''
                                                };
                                        }

                                        if (type == TEXT) {
                                                addFilterField(reference, null, 'contains', defaultValue);
                                        } else if (type == MULTISELECT) {
                                                addFilterField(reference, null, 'anyof', defaultValue);
                                        } else if (type == CHECKBOX) {
                                                addFilterField(reference, null, 'is', defaultValue);
                                        } else if (type == SELECT) {
                                                addFilterField(reference, null, 'is', defaultValue);
                                        } else if (type == LONGTEXT) {
                                                addFilterField(reference, null, 'contains', defaultValue);
                                        } else if (type == CURRENCY) {
                                                addFilterField(reference, null, 'equalto', defaultValue);
                                        } else if (type == INTEGER) {
                                                addFilterField(reference, null, 'equalto', defaultValue);
                                        } else if (type == DATE) {
                                                addFilterField(reference, null, 'on', defaultValue);
                                        }

                                        transfilters.push(id);
                                }
                        }
                        else {
                                throw error.create({
                                        name: names.FilterErrors.MissingFields,
                                        message: MSGS[names.FilterErrors.MissingFields],
                                        notifyOff: true
                                });
                        }
                }

                function addFilterField(id, join, operator, value) {
                        log.debug({ title: "[ep] 17239_ep_api_plugin.js: addFilterField,value", details: id + "--" + value });
                        buildFormParam.CustomTransactionFilters[id] = {
                                join: join || '',
                                operator: operator || '',
                                value: value || ''
                        };

                }

                function addColumn(type, name, reference, isText, displayType, defaultValue, join) {

                        if (type && name && reference) {
                                if (typeValidValuesColumn.indexOf(type) < 0) {
                                        throw error.create({
                                                name: names.FieldErrors.InvalidType,
                                                message: MSGS[names.FieldErrors.InvalidType],
                                                notifyOff: true
                                        });
                                } else if (isText && trueOrFalse.indexOf(isText) < 0) {
                                        throw error.create({
                                                name: names.FieldErrors.InvalidIsText,
                                                message: MSGS[names.FieldErrors.InvalidIsText],
                                                notifyOff: true
                                        });
                                } else if (displayType && displayTypeValidValuesColumn.indexOf(displayType) < 0) {
                                        throw error.create({
                                                name: names.FieldErrors.InvalidDisplayType,
                                                message: MSGS[names.FieldErrors.InvalidDisplayType],
                                                notifyOff: true
                                        });
                                } else {
                                        var id = 'custpage_' + reference;
                                        buildFormParam.CustomTransactionColumns[id] = {
                                                id: id,
                                                type: type,
                                                name: name,
                                                label: name,//SS2 uses label to show the column name
                                                reference: reference,
                                                isText: isText || '',
                                                displayType: displayType || '',
                                                defaultValue: defaultValue || null,
                                                join: join || ''
                                        };
                                }
                        } else {
                                throw error.create({
                                        name: names.FieldErrors.MissingFields,
                                        message: MSGS[names.FieldErrors.MissingFields],
                                        notifyOff: true
                                });
                        }
                }

                function removeFilter(id) {
                        if (id) {
                                if (filtersThatCanBeRemoved.indexOf(id) < 0) {

                                        throw error.create({
                                                name: names.RemoveFilterErrors.InvalidId,
                                                message: MSGS[names.RemoveFilterErrors.InvalidId],
                                                notifyOff: true
                                        });
                                } else {
                                        transfilterstoremove.push(id);
                                }
                        } else {

                                throw error.create({
                                        name: names.RemoveFilterErrors.MissingId,
                                        message: MSGS[names.RemoveFilterErrors.MissingId],
                                        notifyOff: true
                                });
                        }
                }

                function removeField(id) {
                        if (id) {
                                if (fieldsThatCanBeRemoved.indexOf(id) < 0) {

                                        throw error.create({
                                                name: names.RemoveFieldErrors.InvalidId,
                                                message: MSGS[names.RemoveFieldErrors.InvalidId],
                                                notifyOff: true
                                        });
                                } else if (id === 'custpage_2663_aggregate') {
                                        transfieldstoremove.push(id);
                                        transfieldstoremove.push('custpage_2663_agg_method');
                                } else if (id === 'custpage_15529_aggregate') {
                                        transfieldstoremove.push(id);
                                        transfieldstoremove.push('custpage_15529_agg_method');
                                } else {
                                        transfieldstoremove.push(id);
                                }
                        } else {

                                throw error.create({
                                        name: names.RemoveFieldErrors.MissingId,
                                        message: MSGS[names.RemoveFieldErrors.MissingId],
                                        notifyOff: true
                                });
                        }
                }

                /**
                 * Set the payment Type of the form
                 * @param pTypeParam
                 */
                function setPaymentType(pTypeParam) {
                        if (pTypeParam) {
                                // For now supported only  for Custom DD, so to block the Custom EFT implementation this if check is written.
                                if (pTypeParam.toLowerCase() === DD || pTypeParam.toLowerCase() === EFT || pTypeParam.toLowerCase() === CR || pTypeParam.toLowerCase() === PP) {
                                        buildFormParam.paymentType = pTypeParam.toLowerCase();
                                        paymentType = pTypeParam.toLowerCase();
                                }
                                else {
                                        throw error.create({
                                                name: names.Errors.InvalidPaymentType,
                                                message: MSGS[names.Errors.InvalidPaymentType],
                                                notifyOff: true
                                        });
                                }

                        }
                }
                function setGlobalPayment(globalParam) {
                        if (typeof (globalParam) === BOOLEAN) {
                                buildFormParam.isGlobalPayment = globalParam;
                                isGlobalPayment = globalParam;
                        }
                        else {
                                throw error.create({
                                        name: names.Errors.InvalidGlobalPayment,
                                        message: MSGS[names.Errors.InvalidGlobalPayment],
                                        notifyOff: true
                                });
                        }

                }


                function buildUI(context) {


                        var licenseInfo = licenseChecker.getLicenseInfo();
                        if (licenseInfo.hasLicense) {
                                if (paymentType) {
                                        log.debug('[ep] 17239_ep_api_plugin.js: buildUI,EP API: transfilters', transfilters);
                                        if (transfilters) {
                                                buildFormParam.CustomFields['custpage_2663_custom_flds_transfilters'].defaultValue = JSON.stringify(transfilters);
                                        }

                                        if (transfilterstoremove) {
                                                buildFormParam.CustomFields['custpage_2663_remove_flds_transfilters'].defaultValue = JSON.stringify(transfilterstoremove);
                                        }

                                        if (transfieldstoremove) {
                                                buildFormParam.CustomFields['custpage_2663_remove_flds_trans'].defaultValue = JSON.stringify(transfieldstoremove);
                                        }
                                        log.debug('[ep] 17239_ep_api_plugin.js: addFilterField,Before selectionSErvice: requestParam', context.request.parameters);
                                        log.debug('[ep] 17239_ep_api_plugin.js: addFilterField, Before selectionSErvice: buildFormParam', buildFormParam);
                                        epFormObject = paymentSelectionService.getSelectionForm({ requestParameters: context.request.parameters, buildFormParam: buildFormParam });
                                } else {
                                        //var details = "Payment Type Missing. Please provide the payment type for this custom suitelet";
                                        throw error.create({
                                                name: names.Errors.MissingPaymentType,
                                                message: MSGS[names.Errors.MissingPaymentType],
                                                notifyOff: true
                                        });
                                }

                        } else {


                                throw error.create({
                                        name: names.Errors.LicenseError,
                                        message: MSGS[names.Errors.LicenseError],
                                        notifyOff: true
                                });
                        }
                }

                this.BuildUI = buildUI;
                this.RemoveField = removeField;
                this.RemoveFilter = removeFilter;
                this.AddColumn = addColumn;
                this.AddFilter = addFilter;
                this.setPaymentType = setPaymentType;
                this.setGlobalPayment = setGlobalPayment;
                this.GetForm = getForm;
        };





        return {
                getEPForm: getEPForm,
                EPPaymentSelectionForm: EPPaymentSelectionForm
        };
})