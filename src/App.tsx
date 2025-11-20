import './App.css'
import {Controller, useForm, useWatch} from "react-hook-form";
import {
    type ContragentResponse,
    getClient,
    getListResponse, getProducts, type Product, type ResponseData,
} from "./api/api-response.ts";
import {type ChangeEvent, useMemo, useState} from "react";
import {apiSend} from "./api/api-send.ts";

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
    const { register, handleSubmit, getValues, control, setValue } = useForm<FormData>({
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
    const [productsCart, setProductsCart] = useState<Product[] | null>(null);
    const [productArr, setProductArr] = useState<Product[] | null>(null);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);


    const tokenValue = useWatch({ control, name: "token" });
    const telephoneValue = useWatch({ control, name: "telephone" });
    const accountValue = useWatch({ control, name: "account" });
    const warehouseValue = useWatch({ control, name: "warehouse" });
    const organizationValue = useWatch({ control, name: "organization" });
    const costTypeValue = useWatch({ control, name: "costType" });
    const isFormValid = !!(
        tokenValue && telephoneValue && accountValue &&
        warehouseValue && organizationValue && costTypeValue &&
        contragent && productsCart?.length
    );

    const cartSum = useMemo(() => {
        return productsCart?.reduce((acc, item) => acc + (item.count || 1) * item.prices[0].price, 0) || 0;
    }, [productsCart]);

    const cartCount = useMemo(() => {
        return productsCart?.reduce((acc, item) => acc + (item.count || 1), 0) || 0;
    }, [productsCart]);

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
            const productRes = await getProducts(token)
            setProductArr(productRes)
        } catch (e) {
            alert("Ошибка при получении справочников:"+ e);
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
    const onAddProduct = async () => {
        const product = getValues("product");
        if(token === null || product === null) return
        const productsResponse = structuredClone(selectedProduct)
        if (!productsResponse) {
            alert('Товары не найдены')
        } else {
            if (productsCart) {
                if (selectedProduct) {
                    productsResponse.count = 1
                    setProductsCart([...productsCart, productsResponse]);
                } else {
                    alert('Товар уже добавлен')
                }
            } else {
                if(productsResponse){
                    productsResponse.count = 1
                    setProductsCart([productsResponse]);
                }
            }
        }

    }
    const setProductCount = (product: Product, crement: '+' | '-') => {
        if (!productsCart) return;

        const newProducts = productsCart.map(p => {
            if (p.id !== product.id) return p;

            let newCount = p.count || 0;
            if (crement === '+') {
                newCount++;
            } else {
                newCount--;
                if (newCount < 0) newCount = 0;
            }

            return { ...p, count: newCount };
        }).filter(p => p.count ? p.count > 0 : 0);

        setProductsCart(newProducts);
    }
    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setValue("product", value);

        if (value.length === 0) {
            setFilteredProducts([]);
            return;
        }

        const filtered = productArr?.filter(p =>
            p.name.toLowerCase().includes(value.toLowerCase())
        ) || [];

        setFilteredProducts(filtered.slice(0, 50));
    };
    const onSubmitForm = async (formData: FormData) => {
        if (!productsCart || !contragent) {
            alert("Добавьте товары и контрагента");
            return;
        }
        if (!token) return
        const payload: Payload = {
            ...formData,
            contragent: contragent.id,
            contragent_name: contragent.name,
            goods: productsCart.map(p => ({
                nomenclature: p.id,
                nomenclature_name: p.name,
                quantity: p.count || 1,
                price: p.prices[0].price
            })),
        };

        await apiSend(payload, token)
    };


    return (
    <>
        <form onSubmit={handleSubmit(onSubmitForm)} className={'w-full bg-white p-[15px] rounded-lg w-full max-w-[420px]'}>
            <div className={'flex flex-col w-full'}>
                <label>Токен кассы</label>
                <input placeholder="Токен" {...register("token", { required: true })} />
                <button type="button" onClick={onSubmitToken}>Продолжить</button>
            </div>
            <div className={'flex flex-col w-full'}>
                <label>Контрагент (поиск по телефону)</label>
                <div className={'flex w-full gap-[8px] items-center'}>
                    <input type='number' className={'w-full'} placeholder="Телефон клиента" {...register("telephone", { required: true })} />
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
                <div className={'flex w-full gap-[8px] items-center relative'}>
                    <Controller
                        control={control}
                        name="product"
                        rules={{ required: true }}
                        render={({ field }) => (
                            <div className="relative w-full">
                                <input
                                    {...field}
                                    placeholder="Введите название"
                                    className="w-full border p-2"
                                    onChange={e => {
                                        field.onChange(e);
                                        handleSearchChange(e);
                                    }}
                                />
                                {filteredProducts.length > 0 && (
                                    <ul className="absolute bg-white border w-full max-h-60 overflow-auto z-10">
                                        {filteredProducts.map(p => (
                                            <li
                                                key={p.id}
                                                className="p-2 hover:bg-gray-100 cursor-pointer"
                                                onClick={() => {
                                                    field.onChange(p.name);
                                                    setFilteredProducts([]);
                                                    setSelectedProduct(p)
                                                }}
                                            >
                                                {p.name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    />

                    <button type="button" onClick={onAddProduct} className={'!px-[10px] !size-fit !m-0'} disabled={!token || !getValues('product')}>Добавить</button>
                </div>
                {productsCart && <div>
                    {productsCart.map((product) => (
                        <div key={product.id} className={'flex w-full gap-[8px] items-center justify-between'}>
                            <div className='flex flex-col w-full items-start'>
                                <span>{product.name}</span>
                                <span className='opacity-50'>{product.prices[0].price * (product.count ? product.count : 1)} ₽</span>
                            </div>
                            <div className={'flex items-center gap-[8px] items-center justify-between'}>
                                <button className='!w-[32px] !h-[32px] !p-0' type='button' onClick={() => setProductCount(product, '-')}>-</button>
                                <span>{product.count}</span>
                                <button className='!w-[32px] !h-[32px] !p-0 ' type='button' onClick={() => setProductCount(product, '+')}>+</button>
                            </div>
                        </div>
                    ))}
                </div> }
            </div>
            <div>
                <p className={'flex w-full justify-between'}>Итого товаров: <span className='font-bold'>{cartCount}</span></p>
                <p className={'flex w-full justify-between'}>Сумма: <span className='font-bold'>{cartSum} ₽</span></p>
            </div>
            <button type="submit" disabled={!isFormValid}>Создать продажу</button>
            <button type="submit" disabled={!isFormValid}>Создать и провести</button>
        </form>
    </>
    )
}

export default App
type PayloadProduct = {
    nomenclature: number;
    nomenclature_name: string;
    quantity: number;
    price: number;
};

export type Payload = FormData & {
    contragent: number;
    contragent_name: string;
    goods: PayloadProduct[];
};