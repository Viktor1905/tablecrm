import './App.css'
import { useForm, useWatch } from "react-hook-form";
import {
    type ContragentResponse,
    getClient,
    getListResponse, type ResponseData,
} from "./api/api-response.ts";
import {useState} from "react";

const apiUrl = import.meta.env.VITE_API_URL;

type FormData = {
    token: string;
    telephone: number | null;
    account: string;
    warehouse: string;
    organization: string;
    costType: string;
    product: string;
};

function App() {
    const { register, handleSubmit, getValues, control } = useForm<FormData>({
        defaultValues: {
            token: "",
            telephone: null,
            account: "",
            warehouse: "",
            organization: "",
            costType: "",
            product: "",
        }
    });
    const [accounts, setAccounts] = useState<ResponseData[]>([]);
    const [warehouses, setWarehouses] = useState<ResponseData[]>([]);
    const [organizations, setOrganizations] = useState<ResponseData[]>([]);
    const [costTypes, setCostTypes] = useState<ResponseData[]>([]);
    const [token, setToken] = useState<string | null>(null);
    const [contragent, setContragent] = useState<ContragentResponse | null>(null);
    const telephoneValue = useWatch({
        control,
        name: "telephone"
    })

    const onSubmitToken = async () => {
        const token = getValues("token");
        const res = await fetch(`${apiUrl}/docs_sales/?token=` + token);
        if (!res.ok) {
            alert('Failed to fetch token');
            return;
        }
        setToken(token);
        try {
            const [acc, wh, org, ct] = await Promise.all([
                getListResponse(token, "payboxes"),
                getListResponse(token, "warehouses"),
                getListResponse(token, "organizations"),
                getListResponse(token, "price_types")
            ]);
            if (acc) setAccounts(acc);
            if (wh) setWarehouses(wh);
            if (org) setOrganizations(org);
            if (ct) setCostTypes(ct)
        } catch (e) {
            console.error("Ошибка при получении справочников:", e);
        }
    }
    const onSubmitPhone = async () => {
        const tel = getValues("telephone");
        if(token === null || tel === null) return
        const client: ContragentResponse | null = await getClient(token, tel)
        if (!client) {
            alert('Контрагент не найден');
            setContragent(null)
        } else  setContragent(client)
    }
    return (
    <>
        <form onSubmit={handleSubmit(onSubmitToken)} className={'w-full bg-white p-[15px] rounded-lg w-full max-w-[420px]'}>
            <div className={'flex flex-col w-full'}>
                <label>Токен кассы</label>
                <input placeholder="Токен" {...register("token", { required: true })} />
                <button type="button" onClick={onSubmitToken}>Продолжить</button>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Контрагент (поиск по телефону)</label>
                <div className={'flex w-full gap-[8px] items-center'}>
                    <input className={'w-full'} placeholder="Телефон клиента" {...register("telephone", { required: true })} />
                    <button type="button" onClick={onSubmitPhone} className={'!size-fit !m-0 !h-full'} disabled={!token || !telephoneValue}>Поиск</button>
                </div>
                {contragent && <p>Выбран контрагент: <span>{contragent.name}</span></p>}
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Счёт поступления</label>
                <select {...register("account", { required: true })}>
                    <option value="">Выбрать счёт</option>
                    {accounts.map((account) => (
                        <option key={account.id} value={account.id}>{account.name ?? account.type}</option>))
                    }
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Склад отгрузки</label>
                <select {...register("warehouse", { required: true })}>
                    <option value="">Выбрать склад</option>
                    {warehouses.map((warehouse) => (
                        <option key={warehouse.id} value={warehouse.id}>{warehouse.name ?? warehouse.type}</option>))
                    }
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Организация</label>
                <select {...register("organization", { required: true })}>
                    <option value="">Выбрать организацию</option>
                    {organizations.map((organization) => (
                        <option key={organization.id} value={organization.id}>{organization.name ?? organization.type}</option>))
                    }
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
            <label>Тип цены</label>
            <select {...register("costType", { required: true })}>
                <option value="">Выбрать тип</option>
                {costTypes.map((costType) => (
                    <option key={costType.id} value={costType.id}>{costType.name ?? costType.type}</option>))
                }
            </select>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Поиск товара</label>
                <div className={'flex w-full gap-[8px] items-center'}>
                    <input className={'w-full'} placeholder="Введите название" {...register("product", { required: true })} />
                    <button type="submit" className={'!px-[10px] !size-fit !m-0'}>Добавить</button>
                </div>
                <p>Выбран контрагент: <span>someone</span></p>
            </div>
            <div>
                <p className={'flex w-full justify-between'}>Контрагент: <span>fsa</span></p>
                <p className={'flex w-full justify-between'}>Итого товаров: <span></span></p>
                <p className={'flex w-full justify-between'}>Сумма: <span></span></p>
            </div>
            <button type="submit">Создать продажу</button>
            <button type="submit">Создать и провести</button>
        </form>
    </>
    )
}

export default App
