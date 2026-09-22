"use client";

import { deleteRedeemCode } from "@/app/admin/redeem-codes/actions";

export function DeleteCodeForm({ id }: { id: string }) { return <form action={deleteRedeemCode} onSubmit={(event) => { if (!window.confirm("Delete this redeem code permanently? This action cannot be undone.")) event.preventDefault(); }}><input type="hidden" name="id" value={id} /><button className="button button-danger" type="submit">Delete</button></form>; }
