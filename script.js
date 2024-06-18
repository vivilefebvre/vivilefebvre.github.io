'use strict';

// Enveloppe tout le code dans une fonction anonyme pour éviter la pollution de l'espace global
(function () {
    // Enregistre les helpers Handlebars
    Handlebars.registerHelper('compare', function (lvalue, operator, rvalue, options) {
        let operators, result;

        if (arguments.length < 4) {
            throw new Error("Handlerbars Helper 'compare' needs 3 parameters");
        }

        if (options === undefined) {
            options = rvalue;
            rvalue = operator;
            operator = "===";
        }

        // Définition des opérateurs disponibles pour la comparaison
        operators = {
            '==': (l, r) => l == r,
            '===': (l, r) => l === r,
            '!=': (l, r) => l != r,
            '!==': (l, r) => l !== r,
            '<': (l, r) => l < r,
            '>': (l, r) => l > r,
            '<=': (l, r) => l <= r,
            '>=': (l, r) => l >= r,
            'typeof': (l, r) => typeof l == r
        };

        if (!operators[operator]) {
            throw new Error("Handlerbars Helper 'compare' doesn't know the operator " + operator);
        }

        result = operators[operator](lvalue, rvalue);

        // Retourne le résultat de la comparaison
        if (result) {
            return options.fn(this);
        } else {
            return options.inverse(this);
        }
    });

    // Helper Handlebars pour incrémenter une valeur
    Handlebars.registerHelper('increment', function (value) {
        return parseInt(value) + 1;
    });

    // Gestionnaires d'événements pour les changements de filtre et de paramètres
    let unregisterHandlerFunctions = [];

    // Utilise le signal document ready de jQuery pour savoir quand tout a été initialisé
    $(document).ready(function () {
        console.log("Test changement de déploiement");

        console.log("ici");

        // Données mock pour les items
        const itemsMock = [
            {
                model_or_man: "Modèle ADRESSE",
                adresse_nom: "DEF",
                adresse_adr1: "87687",
                adresse_adr2: "8787",
                adresse_rue: "ghi",
                adresse_loc: "oioij",
                adresse_cp: '78',
                adresse_ville: '78',
                adresse_pays: '78',
                nb_colis_or_man: '78',
                
            },
           /*
            {
                model_or_man: "Modèle AUC",
                designation: "DEF",
                ref: "87687",
                tiers_ref: "8787",
                barcode1: "ghi",
                barcode1_type: "oioij",
                pcb: '78',
                
            },
            {
                model_or_man: "Modèle AUB",
                barcode1: "DEF",
                barcode1_type: "87687",
                
                
            },
            {
                model_or_man: "Modèle FNA",
                nb_colis_bp: "9",
                ref: "87687",
                
                
            },
            {
                model_or_man: "Modèle GALLAFAY",
                nb_colis_bp: "9",
                ref: "87687",
                
            },
            {
                model_or_man: "Modèle MAN",
                Reference: "DEF",
                designation: "87687",
                manuel_bn: "8787",
                barcode_manuel: "BASMA",
                pcb: '78',
                
            },
            {
                model_or_man: "Modèle ORC",
                designation: "DEF",
                ref: "87687",
                tiers_ref: "8787",
                barcode1: "ghi",
                barcode1_type: "oioij",
                pcb: '78',
                pi_no_tiers:"23",
                origin_country:"France",
                weight:"65",
                
            },
            {
                model_or_man: "Modèle OXY",
                EAN13: "DEF",
                ref: "87687",
                tiers_ref: "8787",
                pcb: '78',
                designation:"kvj",
                nb_colis_bp:"12",
                weight:"65",
                pi_no_tiers:"23",
                
            },
            {
                model_or_man: "Modèle SMAL",
                nb_colis_bp:"12",
                
            },
            {
                model_or_man: "Modèle SYS",
                designation: "DEF",
                Reference: "87687",           
                barcode1: "ghi",
                barcode1_type: "oioij",
                pcb: '78',
                nb_colis_bp:"12",
                
            },
            {
                model_or_man: "Modèle VERB",                
                ref: "87687",
                barcode1: "ghi",
                barcode1_type: "oioij",
                pcb: '78',
                nb_colis_bp:"12",
                
            },
          */
        ];
        renderItems(itemsMock);

        // Initialise l'extension Tableau
        tableau.extensions.initializeAsync().then(function () {

            const container = document.getElementById('my-extension');
            const url = 'index.html';

            // Charge le contenu HTML de l'extension dans le conteneur
            fetch(url)
                .then(response => response.text())
                .then(html => {
                    container.innerHTML = html;
                })
                .catch(error => console.error(error));

            // Obtient les paramètres du tableau de bord
            tableau.extensions.dashboardContent.dashboard.getParametersAsync().then((parameters) => {
                let worksheet;

                // Références aux différentes feuilles de travail
                const manuel_ws = tableau.extensions.dashboardContent.dashboard.worksheets[2];
                const adresse_ws = tableau.extensions.dashboardContent.dashboard.worksheets[0];
                const course_ws = tableau.extensions.dashboardContent.dashboard.worksheets[1];

                console.log("Afficher les paramètres : ", parameters);
                const entryTypeParameter = parameters.find(p => p.name === 'type_entree');
                const uniqueReferenceParameter = parameters.find(p => p.name === "unique_ref");
                const manualBNParameter = parameters.find(p => p.name === "manuel_bn");
                const manualReferenceParameter = parameters.find(p => p.name === "manuel_ref");
                const adressePrincipaleParameter = parameters.find(p => p.name === "adresse_principale");
                const adresseNombreParameter = parameters.find(p => p.name === "adresse_nb");

                if (entryTypeParameter) {
                    console.log("=> Initialisation de l'affichage");
                    const isUnique = uniqueReferenceParameter.currentValue.nativeValue;
                    const entryTypeValue = entryTypeParameter.currentValue.nativeValue;
                    if (entryTypeValue === "Manuel") {
                        worksheet = manuel_ws;
                    } else if (entryTypeValue === "Adresse") {
                        worksheet = adresse_ws;
                    } else if (entryTypeValue === "Course") {
                        worksheet = course_ws;
                    }
                    worksheet.getSummaryDataAsync().then((sumdata) => {
                        const items = convertDataToItems(sumdata, isUnique);
                        renderItems(items);

                        // Attache l'événement de changement de paramètre
                        entryTypeParameter.addEventListener(tableau.TableauEventType.ParameterChanged, (parameterChangedEvent) => {
                            parameterChangedEvent.getParameterAsync().then((parameter) => {
                                const entryTypeValue = parameter.currentValue.nativeValue;
                                if (entryTypeValue === "Manuel") {
                                    worksheet = manuel_ws;
                                } else if (entryTypeValue === "Adresse") {
                                    worksheet = adresse_ws;
                                } else if (entryTypeValue === "Course") {
                                    worksheet = course_ws;
                                }
                                worksheet.getSummaryDataAsync().then((sumdata) => {
                                    const items = convertDataToItems(sumdata, isUnique);
                                    renderItems(items);
                                });
                            });
                        });
                    });
                }

                if (uniqueReferenceParameter) {
                    // Écoute les changements du paramètre de référence unique
                    uniqueReferenceParameter.addEventListener(tableau.TableauEventType.ParameterChanged, function (parameterChangedEvent) {
                        parameterChangedEvent.getParameterAsync().then((parameter) => {
                            const isUnique = parameter.currentValue.nativeValue;
                            course_ws.getSummaryDataAsync().then((sumdata) => {
                                console.log("=> Récupération 'Voir étiquette unique'");
                                const items = convertDataToItems(sumdata, isUnique);
                                renderItems(items);
                            });
                        });
                    });
                }

                if (manualBNParameter) {
                    handleParameterChange(manualBNParameter, manuel_ws);
                }

                if (manualReferenceParameter) {
                    handleParameterChange(manualReferenceParameter, manuel_ws);
                }

                if (adressePrincipaleParameter) {
                    handleParameterChange(adressePrincipaleParameter, adresse_ws);
                }

                if (adresseNombreParameter) {
                    handleParameterChange(adresseNombreParameter, adresse_ws);
                }

                const all_ws = [manuel_ws, adresse_ws, course_ws];

                // Attache les gestionnaires d'événements de changement de filtre
                all_ws.forEach(worksheet => {
                    unregisterHandlerFunctions.push(worksheet.addEventListener(tableau.TableauEventType.FilterChanged, function (filterEvent) {
                        // Obtient les données filtrées
                        console.log("=> Ça filtre ", worksheet.name);
                        worksheet.getSummaryDataAsync().then((sumdata) => {
                            const items = convertDataToItems(sumdata, false);
                            // Affiche les items filtrés
                            renderItems(items);
                        });
                    }));
                });
            });

        });
    });

    /**
     * Gère les écouteurs de changement de paramètres sauf unique_ref
     * @param {Object} parameter - Le paramètre à écouter
     * @param {Object} worksheet - La feuille de travail associée
     * @param {boolean} isUnique - Indique si le paramètre est unique
     */
    function handleParameterChange(parameter, worksheet, isUnique = false) {
        parameter.addEventListener(tableau.TableauEventType.ParameterChanged, (parameterChangedEvent) => {
            parameterChangedEvent.getParameterAsync().then(() => {
                worksheet.getSummaryDataAsync().then((sumdata) => {
                    console.log("=> Ça paramètre ", worksheet.name);
                    const items = convertDataToItems(sumdata, isUnique);
                    renderItems(items);
                });
            });
        });
    }

    /**
     * Affiche les items dupliqués.
     * @param {Array} list - Les données résumées de Tableau
     * @returns {Array} - Les items dupliqués
     */
    function duplicateObjects(list) {
        return list.reduce((acc, obj) => {
            const numDuplicates = Math.max(1, obj.nb_colis_or_man || 1);
            const duplicatedObjects = Array.from({ length: numDuplicates }, () => ({ ...obj }));
            return [...acc, ...duplicatedObjects];
        }, []);
    }

    /**
     * Convertit les données résumées en tableau d'items.
     * @param {Object} sumdata - Les données résumées à convertir
     * @param {boolean} isUnique - Indique si les items doivent être uniques
     * @returns {Array} - Le tableau d'items
     */
    function convertDataToItems(sumdata, isUnique) {
        const { columns, data } = sumdata;
        console.log("Columns : ", columns);
        console.log("Data : ", data);
        const items = data.map((row) => {
            const item = {};
            for (let i = 0; i < columns.length; i++) {
                let field = columns[i].fieldName;
                const match = field.match(/\(([^)]+)\)/);
                if (match) {
                    field = match[1]; // Utilise le texte entre parenthèses
                }

                item[field] = row[i].formattedValue;
            }
            console.log("Item : ", item);
            return item;
        });

        if (!isUnique) {
            const duplicatedItems = duplicateObjects(items);
            return duplicatedItems;
        } else {
            return items;
        }
    }

    /**
     * Charge un template HTML depuis un fichier et le retourne en tant que chaîne.
     * @param {string} modelOrMan - Le nom du modèle ou du fabricant.
     * @returns {Promise<string>} - Le contenu HTML du template.
     */
    function loadTemplate(modelOrMan) {
        const templateName = modelOrMan.replace('Modèle ', '').toUpperCase();
        const templatePath = `templates2/${templateName}/${templateName}.html`;
        return fetch(templatePath)
            .then(response => response.text())
            .catch(error => {
                console.error(`Failed to load template ${templateName}:`, error);
                return '<div>No template found for this model.</div>';
            });
    }

    /**
     * Charge le fichier CSS pour un modèle donné.
     * @param {string} modelOrMan - Le nom du modèle ou du fabricant.
     */
    function loadCSS(modelOrMan) {
        const templateName = modelOrMan.replace('Modèle ', '').toUpperCase();
        const cssPath = `templates2/${templateName}/style.css`;
        const linkElement = document.createElement('link');
        linkElement.rel = 'stylesheet';
        linkElement.href = cssPath;
        document.head.appendChild(linkElement);
    }

    /**
     * Compile et rend un template Handlebars.
     * @param {string} templateContent - Le contenu HTML du template.
     * @param {Object} data - Les données à utiliser pour le rendu du template.
     * @returns {string} - Le HTML rendu.
     */
    function renderHandlebarsTemplate(templateContent, data) {
        const template = Handlebars.compile(templateContent);
        return template(data);
    }

    /**
     * Affiche les items dans le template my-extension.html.
     * @param {Array} items - Les items à afficher.
     */
    async function renderItems(items) {
        const container = document.createElement('div');
        container.className = 'container';

        console.log("Items : ", items);

        for (const [index, item] of items.entries()) {
            const itemContainer = document.createElement('div');
            let itemClass = '';
            let templateContent = '';

            switch (item.model_or_man) {
                case 'Modèle AUC':
                    itemClass = 'auchan';
                    templateContent = await loadTemplate('AUC');
                    break;
                case 'Modèle ADRESSE':
                    itemClass = 'adresse';
                    templateContent = await loadTemplate('ADRESSE');
                    break;
                case 'Modèle AUB':
                    itemClass = 'aubert';
                    templateContent = await loadTemplate('AUB');
                    break;
                case 'Modèle FNA':
                    itemClass = 'fnac';
                    templateContent = await loadTemplate('FNA');
                    break;
                case 'Modèle GALLAFAY':
                    itemClass = 'galerielafayette';
                    templateContent = await loadTemplate('GALLAFAY');
                    break;
                case 'Modèle MAN':
                    itemClass = 'manual';
                    templateContent = await loadTemplate('MAN');
                    break;
                case 'Modèle ORC':
                    itemClass = 'orchestra';
                    templateContent = await loadTemplate('ORC');
                    break;
                case 'Modèle OXY':
                    itemClass = 'oxybul';
                    templateContent = await loadTemplate('OXY');
                    break;
                case 'Modèle SMAL':
                    itemClass = 'smallable';
                    templateContent = await loadTemplate('SMAL');
                    break;
                case 'Modèle SYS':
                    itemClass = 'systemu';
                    templateContent = await loadTemplate('SYS');
                    break;
                case 'Modèle VERB':
                    itemClass = 'verbaudet';
                    templateContent = await loadTemplate('VERB');
                    break;

                // Ajoutez des cas pour d'autres modèles si nécessaire...
                default:
                    templateContent = '<div>No template found for this model.</div>';
            }

            // Charge le CSS associé au modèle
            loadCSS(item.model_or_man);

            itemContainer.className = `${itemClass} item`;
            itemContainer.innerHTML = renderHandlebarsTemplate(templateContent, { item, index });

            container.appendChild(itemContainer);
        }

        // Remplace le contenu du body par le conteneur d'items
        document.body.innerHTML = '';
        document.body.appendChild(container);

        // Ajoute le bouton d'impression
        const printButton = document.createElement('button');
        printButton.id = 'print-button';
        printButton.textContent = 'Imprimer';
        document.body.appendChild(printButton);
        printButton.addEventListener('click', function () {
            // Imprime l'extension
            window.print();
        });
    }

})();
