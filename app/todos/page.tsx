import React from 'react'
let apiUser = "https://to-dos-api.softclub.tj/api/users"
let apiTodos = "https://to-dos-api.softclub.tj/api/todos"
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { revalidatePath } from 'next/dist/server/web/spec-extension/revalidate'
const Todos = async () => {
    async function getUsers() {
        "use server"
        const response = await fetch(apiUser, { cache: 'no-store' })
        return response.json()
    }

    async function getTodos() {
        "use server"
        const response = await fetch(apiTodos, { cache: 'no-store' })
        return response.json()
    }
    async function addTodo(formData: FormData) {
        "use server"
        const file = formData.get('images')
        const userId = formData.get('userId')
        if (!(file instanceof File) || !file.name || typeof userId !== 'string' || !userId) return

        const body = new FormData()
        body.append('name', String(formData.get('name') ?? '').trim())
        body.append('description', String(formData.get('description') ?? '').trim())
        body.append('userId', userId)
        body.append('priority', String(formData.get('priority') || 'medium'))
        body.append('images', file)

        const dueDate = formData.get('dueDate')
        if (typeof dueDate === 'string' && dueDate.trim()) {
            body.append('dueDate', dueDate.trim())
        }

        const response = await fetch(apiTodos, { method: 'POST', body })
        revalidatePath('/todos')
    }
    async function editTodo(formData: FormData) {
        "use server"
        const id = Number(formData.get('id'))
        if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Invalid todo.')

        const name = String(formData.get('name') ?? '').trim()
        const description = String(formData.get('description') ?? '').trim()
        const userId = Number(formData.get('userId'))
        const priority = String(formData.get('priority') || 'medium')
        const dueDate = String(formData.get('dueDate') ?? '').trim() || undefined

        if (!name || !description || !Number.isSafeInteger(userId) || userId <= 0) {
            throw new Error('Enter a name, description, and assignee.')
        }

        const response = await fetch(`${apiTodos}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description, userId, priority, dueDate }),
        })

        if (!response.ok) {
            const problem: { errors?: Record<string, string[]>; detail?: string } | null = await response.json().catch(() => null)
            const errors = Object.values(problem?.errors ?? {}).flat().join(' ')
            throw new Error(errors || problem?.detail || `Could not save todo (${response.status}).`)
        }

        revalidatePath('/todos')
    }
    async function deleteTodo(formData: FormData) {
        "use server"
        const id = formData.get("id")
        await fetch(`${apiTodos}/${id}`, {
            method: 'DELETE',
        })
        revalidatePath('/todos')
    }
    const dataUser = await getUsers();
    const dataTodos = await getTodos();
    return (
        <div className="flex flex-col items-center">

            <div>
                <Table className="w-[800px] mx-auto">
                    <TableCaption>A list of your recent invoices.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="font-medium text-2xl w-[500px]">Name</TableHead>
                            <TableHead className="font-medium text-2xl">Age</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {dataUser.data?.map((el: any) => (
                            <TableRow key={el.id}>
                                <TableCell className="font-medium text-2xl">{el.name}</TableCell>
                                <TableCell className="font-medium text-2xl">{el.age}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <Dialog>
                <DialogTrigger render={<Button />}>Add todo</DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add todo</DialogTitle>
                    </DialogHeader>
                    <form action={addTodo} className="grid gap-3">
                        <label className="grid gap-1">
                            Name
                            <Input name="name" maxLength={100} required />
                        </label>
                        <label className="grid gap-1">
                            Description
                            <textarea name="description" maxLength={1000} rows={3} required className="rounded-lg border p-2" />
                        </label>
                        <label className="grid gap-1">
                            Assignee
                            <select name="userId" defaultValue="" required className="h-8 rounded-lg border bg-background px-2">
                                <option value="" disabled>Select assignee</option>
                                {dataUser.data?.map((user: { id: number; name: string }) => (
                                    <option key={user.id} value={user.id}>{user.name}</option>
                                ))}
                            </select>
                        </label>
                        <label className="grid gap-1">
                            Priority
                            <select name="priority" defaultValue="medium" className="h-8 rounded-lg border bg-background px-2">
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </label>
                        <label className="grid gap-1">
                            Due date
                            <Input name="dueDate" type="date" />
                        </label>
                        <label className="grid gap-1">
                            Images
                            <Input name="images" type="file" accept=".jpg,.jpeg,.png,.webp,.gif" multiple required />
                        </label>
                       <DialogClose><Button type="submit">Add</Button></DialogClose>
                    </form>
                </DialogContent>
            </Dialog>
            <div className="grid grid-cols-4 p-5  justify-center  gap-20">

                {
                    dataTodos.data?.map((el: any) => {
                        const userId = el.userId ?? el.owner?.id ?? ''
                        return (
                            <div className="" key={el.id}>
                                <div>
                                    <Carousel className="w-[200px] h-[200px]">
                                        <CarouselContent>
                                            {el.images?.map((img: any) => {
                                                return (
                                                    <CarouselItem key={img.id}>
                                                        <img src={img.url} alt="image" className="w-[200px] h-[200px]" />
                                                    </CarouselItem>
                                                )
                                            })}
                                        </CarouselContent>
                                        <CarouselPrevious />
                                        <CarouselNext />
                                    </Carousel>

                                </div>
                                <p>{el.name}</p>
                                <p className="text-xl">{el.description}</p>

                                <div className="flex items-center gap-2">
                                    <Dialog key={el.updatedAt}>
                                        <DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Edit todo</DialogTitle>
                                            </DialogHeader>
                                            <form action={editTodo} className="grid gap-3">
                                                <input type="hidden" name="id" value={el.id} />
                                                <label className="grid gap-1">
                                                    Name
                                                    <Input name="name" defaultValue={el.name} maxLength={100} required />
                                                </label>
                                                <label className="grid gap-1">
                                                    Description
                                                    <textarea name="description" defaultValue={el.description} maxLength={1000} rows={3} required className="rounded-lg border p-2" />
                                                </label>
                                                <label className="grid gap-1">
                                                    Assignee
                                                    <select name="userId" defaultValue={userId} required className="h-8 rounded-lg border bg-background px-2">
                                                        <option value="" disabled>Select assignee</option>
                                                        {userId !== '' && !dataUser.data?.some((user: { id: number }) => user.id === userId) && (
                                                            <option value={userId}>{el.owner?.id === userId ? el.owner.name : `User #${userId}`}</option>
                                                        )}
                                                        {dataUser.data?.map((user: { id: number; name: string }) => (
                                                            <option key={user.id} value={user.id}>{user.name}</option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label className="grid gap-1">
                                                    Priority
                                                    <select name="priority" defaultValue={el.priority ?? 'medium'} className="h-8 rounded-lg border bg-background px-2">
                                                        <option value="low">Low</option>
                                                        <option value="medium">Medium</option>
                                                        <option value="high">High</option>
                                                    </select>
                                                </label>
                                                <label className="grid gap-1">
                                                    Due date
                                                    <Input name="dueDate" type="date" defaultValue={el.dueDate?.slice(0, 10)} />
                                                </label>
                                                <Button type="submit">Save</Button>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                    <form action={deleteTodo}>
                                        <input type="hidden" name="id" value={el.id} />
                                        <button className="bg-blue-500 text-white px-4 py-2 rounded">Delete</button>
                                    </form>
                                </div>
                            </div>
                        )
                    })
                }
            </div>

        </div>
    )
}

export default Todos
