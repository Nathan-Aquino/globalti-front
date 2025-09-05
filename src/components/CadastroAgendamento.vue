<template>
    <v-row class="h-100" justify="center" align="center" no-gutters>
        <v-col cols="12">
            <v-card class="pa-4">
                <v-card-title class="d-flex align-center">
                    <v-icon icon="mdi-list-box-outline"></v-icon> &nbsp;
                    Novo Agendamento
                    <v-spacer></v-spacer>
                </v-card-title>
                <v-divider class="my-2"></v-divider>
                <v-form ref="form">
                    <v-row class="mt-2 ga-2">
                        <v-col>
                            <v-text-field
                                label="Conta de Origem"
                                variant="outlined"
                                validate-on="blur"
                                :rules="[obligatoryRule(), minLengthRule(10)]"
                                required
                                counter="10"
                                :maxlength="10"
                                clearable
                                v-model="contaOrigem"
                            ></v-text-field>
                        </v-col>
                        <v-col>
                            <v-text-field
                                label="Conta de Destino"
                                variant="outlined"
                                validate-on="blur"
                                :rules="[obligatoryRule(), minLengthRule(10)]"
                                required
                                counter="10"
                                :maxlength="10"
                                clearable
                                v-model="contaDestino"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                    <v-row class="ga-2">
                        <v-col>
                            <v-text-field
                                label="Valor (R$)"
                                variant="outlined"
                                validate-on="blur"
                                :rules="[obligatoryRule(), onlyNumbersRule()]"
                                required
                                clearable
                                v-model="valor"
                            ></v-text-field>
                        </v-col>
                        <v-col>
                            <v-text-field
                                label="Valor da Taxa (R$)"
                                variant="outlined"
                                type="decimal"
                                disabled
                                required
                                v-model="taxa"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                    <v-row class="ga-2">
                        <v-col>
                            <v-text-field
                                label="Data de Agendamento"
                                variant="outlined"
                                type="date"
                                disabled
                                required
                                v-model="today"
                            ></v-text-field>
                        </v-col>
                        <v-col>
                            <v-text-field
                                label="Data de Transferência"
                                variant="outlined"
                                type="date"
                                validate-on="blur"
                                :rules="[obligatoryRule(), notPastDateRule()]"
                                required
                                clearable
                                v-model="dataTransferencia"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                </v-form>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn variant="tonal" color="primary" @click="validateAndSave"> Cadastrar </v-btn>
                    <v-btn variant="tonal" @click="$emit('showDialog')"> Cancelar </v-btn>
                </v-card-actions>
            </v-card>
        </v-col>
    </v-row>
</template>
<script setup>
    import { ref, watch } from 'vue';
    import { toast } from 'vue3-toastify';
    import { obligatoryRule, onlyNumbersRule, minLengthRule, notPastDateRule } from '@/services/validationRules.js';
    import axios from 'axios';
    import 'vue3-toastify/dist/index.css';

    const emit = defineEmits(['getAgendamentos', 'showDialog']);
    const form = ref();
    const today = new Date().toISOString().slice(0, 10);
    const dataTransferencia = ref('');
    const taxa = ref(null);
    const valor = ref(null);
    const contaOrigem = ref(null);
    const contaDestino = ref(null);
    const flagErrorTax = ref(false);

    const calculateTaxaByInterval = (dataAgendamento, dataTransferencia) => {
        if (!dataAgendamento || !dataTransferencia || !valor.value) return null;

        const [aY, aM, aD] = dataAgendamento.split('-').map(Number);
        const [tY, tM, tD] = dataTransferencia.split('-').map(Number);
        const agendamento = new Date(aY, aM - 1, aD);
        const transferencia = new Date(tY, tM - 1, tD);
        const diffMs = transferencia - agendamento;
        const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        flagErrorTax.value = false;

        switch (true) {
            case (diffDias === 0):
                return 3 + (valor.value * 0.025);
            case (diffDias >= 1 && diffDias <= 10):
                return 12;
            case (diffDias >= 11 && diffDias <= 20):
                return valor.value * 0.082;
            case (diffDias >= 21 && diffDias <= 30):
                return valor.value * 0.069;
            case (diffDias >= 31 && diffDias <= 40):
                return valor.value * 0.047;
            case (diffDias >= 41 && diffDias <= 50):
                return valor.value * 0.017;
        }

        toast.error('Data de transferência inválida, não existe taxa aplicável!', {
            position: toast.POSITION.BOTTOM_RIGHT,
        });

        flagErrorTax.value = true;

        return null;
    }

    watch(dataTransferencia, (novaData) => {
        const taxaCalculada = calculateTaxaByInterval(today, novaData);
        taxa.value = taxaCalculada !== null ? Number(taxaCalculada).toFixed(2) : null;
    });

    watch(valor, () => {
        if (dataTransferencia.value) {
            const taxaCalculada = calculateTaxaByInterval(today, dataTransferencia.value);
            taxa.value = taxaCalculada !== null ? Number(taxaCalculada).toFixed(2) : null;
        }
    });

    const validateAndSave = async () => {
        const { valid } = await form.value.validate();

        if (flagErrorTax.value) {
            toast.error('Não é possível cadastrar o agendamento com a taxa inválida!', {
                position: toast.POSITION.BOTTOM_RIGHT,
            });
            return;
        }

        if (!valid) {
            toast.error('Por favor, preencha todos os campos obrigatórios!', {
                position: toast.POSITION.BOTTOM_RIGHT,
            });
            return;
        }

        try {
            await axios.post('http://localhost:8080/api/agendamentos-transferencias', {
                contaOrigem: contaOrigem.value,
                contaDestino: contaDestino.value,
                valor: Number(valor.value).toFixed(2),
                taxa: Number(taxa.value).toFixed(2),
                dataAgendamento: today,
                dataTransferencia: dataTransferencia.value
            });
            toast.success('Agendamento cadastrado com sucesso!', { position: toast.POSITION.BOTTOM_RIGHT });
            emit('getAgendamentos');
            emit('showDialog');
        } catch (error) {
            toast.error('Erro ao cadastrar agendamento!', { position: toast.POSITION.BOTTOM_RIGHT });
        }
    };
</script>