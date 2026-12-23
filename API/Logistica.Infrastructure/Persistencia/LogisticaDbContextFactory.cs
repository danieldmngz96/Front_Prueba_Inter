using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Logistica.Infrastructure.Persistencia;

public sealed class LogisticaDbContextFactory : IDesignTimeDbContextFactory<LogisticaDbContext>
{
    public LogisticaDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<LogisticaDbContext>()
            .UseSqlite("Data Source=logistica.db")
            .Options;
        return new LogisticaDbContext(options);
    }
}
