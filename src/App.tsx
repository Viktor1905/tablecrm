import './App.css'
import {useState} from "react";
import { useForm } from "react-hook-form";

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
    const [step, setStep] = useState<1 | 2>(1);

    const { register, handleSubmit, reset } = useForm<FormData>({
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
    const onSubmitToken = async (data: FormData) => {
        const res = await fetch("/api/data?token=" + data.token);
    }
    return (
    <>
        <form onSubmit={handleSubmit(onSubmitToken)} className={'w-full bg-white p-[15px] rounded-lg w-full max-w-[420px]'}>
            <div className={'flex flex-col w-full'}>
                <label>Токен кассы</label>
                <input placeholder="Токен" {...register("token", { required: true })} />
                <button type="submit">Продолжить</button>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Контрагент (поиск по телефону)</label>
                <div className={'flex w-full gap-[8px] items-center'}>
                    <input className={'w-full'} placeholder="Телефон клиента" {...register("telephone", { required: true })} />
                    <button type="submit" className={'!size-fit !m-0 !h-full'}>Поиск</button>
                </div>

                <p>Выбран контрагент: <span>someone</span></p>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Счёт поступления</label>
                <select {...register("account", { required: true })}>
                    <option value="">Выбрать счёт</option>
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Склад отгрузки</label>
                <select {...register("warehouse", { required: true })}>
                    <option value="">Выбрать склад</option>
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Организация</label>
                <select {...register("organization", { required: true })}>
                    <option value="">Выбрать организацию</option>
                </select>
            </div>
            <div className={'flex flex-col w-full'}>
            <label>Тип цены</label>
            <select {...register("costType", { required: true })}>
                <option value="">Выбрать тип</option>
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
