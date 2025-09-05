<template>
    <v-container class="fill-height">
        <v-row class="h-100" justify="center" align="center" no-gutters>
            <v-col cols="11">
                <v-card class="pa-4" elevation="16">
                    <v-card-title class="d-flex align-center">
                        <v-icon icon="mdi-view-agenda-outline"></v-icon> &nbsp;
                        Agendamentos de Transferências
                        <v-spacer></v-spacer>
                        <v-btn color="primary" @click="showDialog">
                            Cadastrar novo agendamento
                        </v-btn>
                    </v-card-title>
                    <v-divider class="my-2"></v-divider>
                    <v-data-table
                        :headers="headers"
                        :items="itens"
                    >
                        <template #item.valor="{ item }">
                          {{ Number(item.valor).toFixed(2) }}
                        </template>
                        <template #item.taxa="{ item }">
                          {{ Number(item.taxa).toFixed(2) }}
                        </template>
                        <template #item.dataAgendamento="{ item }">
                          {{ formatDate(item.dataAgendamento) }}
                        </template>
                        <template #item.dataTransferencia="{ item }">
                          {{ formatDate(item.dataTransferencia) }}
                        </template>
                        <template #item.actions="{ item }">
                            <v-icon icon="mdi-trash-can-outline" color="red" @click="showDialogDelete(item)">mdi-delete</v-icon>
                        </template>
                    </v-data-table>
                </v-card>
                <v-dialog
                    v-model="flagDialog"
                    width="900"
                >
                    <CadastroAgendamento @showDialog="showDialog" @getAgendamentos="getAgendamentos"/>
                </v-dialog>
                <v-dialog
                    v-model="flagDialogDelete"
                    width="900"
                >
                    <v-card class="pa-4">
                        <v-card-title class="d-flex align-center">
                            <v-icon icon="mdi-trash-can-outline" color="red"></v-icon> &nbsp;
                            Deletar Agendamento
                            <v-spacer></v-spacer>
                        </v-card-title>
                        <v-divider class="my-2"></v-divider>
                        <v-card-text>
                            Tem certeza que deseja deletar este agendamento?
                        </v-card-text>
                        <v-card-actions>
                            <v-spacer></v-spacer>
                            <v-btn variant="tonal" color="primary" @click="deleteAgendamento"> Deletar </v-btn>
                            <v-btn variant="tonal" @click="showDialogDelete"> Cancelar </v-btn>
                        </v-card-actions>
                    </v-card>
                </v-dialog>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import axios from 'axios';
    import CadastroAgendamento from './CadastroAgendamento.vue';
import { toast } from 'vue3-toastify';

    const flagDialog = ref(false);
    const flagDialogDelete = ref(false);
    const itens = ref([]);
    const idForDelete = ref(null);

    const headers = [
        { 
            align: 'center',
            key: 'id',
            title: 'ID',
        },
        {
            align: 'center',
            key: 'contaOrigem',
            title: 'Conta de Origem',
            sortable: false,
        },
        {
            align: 'center',
            key: 'contaDestino',
            title: 'Conta de Destino',
            sortable: false,
        },
        {
            align: 'center',
            key: 'valor',
            title: 'Valor(R$)',
        },
        {
            align: 'center',
            key: 'taxa',
            title: 'Taxa(R$)',
        },
        {
            align: 'center',
            key: 'dataAgendamento',
            title: 'Data do Agendamento',
        },
        {
            align: 'center',
            key: 'dataTransferencia',
            title: 'Data da Transferência',
        },
        {
            align: 'center',
            key: 'actions',
            title: 'Ações',
            sortable: false,
        }
    ];

    const getAgendamentos = async () => {
        try {
            const { data } = await axios.get('http://localhost:8080/api/agendamentos-transferencias');
            itens.value = data;
        } catch (error) {
            itens.value = [];
        }
    };

    onMounted(() => {
      getAgendamentos();
    });

    const showDialog = () => {
        flagDialog.value = !flagDialog.value;
    };

    const showDialogDelete = (item) => {
        if (item) idForDelete.value = item.id;
        flagDialogDelete.value = !flagDialogDelete.value;
    };

    const deleteAgendamento = async () => {
        try {
            await axios.delete(`http://localhost:8080/api/agendamentos-transferencias/${idForDelete.value}`);
            getAgendamentos();
            toast.success('Agendamento deletado com sucesso!', { position: toast.POSITION.BOTTOM_RIGHT });
        } catch (error) {
            toast.error('Erro ao deletar agendamento!', { position: toast.POSITION.BOTTOM_RIGHT });
        } finally {
            flagDialogDelete.value = false;
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    };
</script>