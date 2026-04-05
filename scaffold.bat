cd /d "%~dp0"
cd api

dotnet build


dotnet ef dbcontext scaffold "server=localhost;port=3006;user=todo;password=12345678;database=ToDo" Pomelo.EntityFrameworkCore.MySql --project ToDo.csproj --startup-project ToDo.csproj -c ToDoDbContext -o Models -f --no-pluralize --verbose

pause