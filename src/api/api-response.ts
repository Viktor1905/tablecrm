const apiUrl = import.meta.env.VITE_API_URL;

export async function getListResponse(token: string, endpoint: string): Promise<ResponseData[] | null> {
    const nameField = endpoint === 'organizations' ? 'type' : 'name';
    try {
        const response = await fetch(`${apiUrl}/${endpoint}/?token=` + token);
        if (!response.ok) {
            return null;
        }
        const data = await response.json();
        if (!Array.isArray(data.result)) return null;

        const result: ResponseData[] | null = (data as { result: unknown[] }).result
            .map((acc: unknown) => {
                if (
                    acc &&
                    typeof acc === 'object' &&
                    'id' in acc &&
                    typeof (acc as Record<string, unknown>).id === 'number' &&
                    nameField in acc &&
                    typeof (acc as Record<string, unknown>)[nameField] === 'string'
                ) {
                    return {
                        id: (acc as Record<string, unknown>).id,
                        [nameField]: (acc as Record<string, unknown>)[nameField] as string
                    } as ResponseData;
                }
                return null;
            })
            .filter((acc): acc is ResponseData => acc !== null);
        return (result);
    } catch (e) {
        console.error("Ошибка при получении счетов:", e);
        return null;
    }
}

export type ResponseData =
    | { id: number; name: string; type?: never }
    | { id: number; type: string; name?: never };


export async function getClient(token: string, tel: number): Promise<ContragentResponse | null> {
    try {
        const response = await fetch(`${apiUrl}/contragents/?token=` + token + `&phone=${tel}`);
        const data = await response.json();
        const firstContragent = data.result[0]
        if (!firstContragent) {
            return null;
        }
        return {
            id: firstContragent.id,
            name: firstContragent.name,
        };
    }
    catch (e) {
            console.error("Ошибка при получении счетов:", e);
            return null;
        }
}

export type ContragentResponse = {
    id: number;
    name: string;
}

export async function getProduct(name: string, token: string): Promise<Product[] | null> {
    try {
        const response = await fetch(`${apiUrl}/nomenclature/?token=` + token + `&name=${name}`);
        const data = await response.json();
        if (!data.result) {
            return null;
        }
        const result: Product[] | null = (data as { result: unknown[] }).result
            .map((acc: unknown) => {
                if (
                    acc &&
                    typeof acc === 'object' &&
                    'id' in acc &&
                    typeof acc.id === 'number' &&
                    'name' in acc &&
                    typeof acc.name === 'string' &&
                    'prices' in acc
                ) {
                    return {
                        id: acc.id,
                        name: acc.name,
                        prices: acc.prices || [{price: 0, price_type: 'string'}],
                    } as ResponseData;
                }
                return null;
            })
            .filter((acc): acc is Product => acc !== null);
        return (result);

    }
    catch (e) {
        console.error("Ошибка при получении счетов:", e);
        return null;
    }
}
export type Product = {
    name: string;
    id: number;
    prices: Prices[];
    count?: number;
}
type Prices = {
    price: number,
    price_type: string
}