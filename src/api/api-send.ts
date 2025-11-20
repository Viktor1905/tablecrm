import type {Payload} from "../App.tsx";

export async function apiSend(payload: Payload, token: string) {
    try {
        const res = await fetch(`${apiUrl}/docs_sales/?token=` + token, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify([payload])
        });

        if (!res.ok) {
            throw new Error("Ошибка при создании продажи");
        }

        const result = await res.json();
        console.log(result);
        alert("Продажа успешно создана");
    } catch (err) {
        console.error(err);
        alert("Ошибка при отправке");
    }
}

const apiUrl = import.meta.env.VITE_API_URL;
