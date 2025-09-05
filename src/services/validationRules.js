import * as yup from 'yup';

export const obligatoryRule = (mensagem = "Campo obrigatório!") => {
    return (v) => yup.string().required().isValidSync(v) || mensagem;
};

export const minLengthRule = (min, mensagem) => {
    return (v) => yup.string().min(min).isValidSync(v) || mensagem || `Mínimo de ${min} caracteres!`;
};

export const onlyNumbersRule = (mensagem = "Apenas números!") => {
    return (v) => yup.string().matches(/^\d+(?:[\.,]\d+)?$/, mensagem).isValidSync(v) || mensagem;
};

export const notPastDateRule = (mensagem = "A data não pode ser anterior a hoje!") => {
    return (v) => {
        if (!v) return mensagem;
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(v)) return mensagem;
        const [year, month, day] = v.split('-').map(Number);
        const inputValue = Date.UTC(year, month - 1, day);
        const now = new Date();
        const todayValue = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        return inputValue >= todayValue ? true : mensagem;
    };
};