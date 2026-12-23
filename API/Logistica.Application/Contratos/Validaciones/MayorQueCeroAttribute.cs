using System.ComponentModel.DataAnnotations;

namespace Logistica.Application.Contratos.Validaciones;

[AttributeUsage(AttributeTargets.Property)]
public sealed class MayorQueCeroAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        var esPositivo = value switch
        {
            decimal numeroDecimal => numeroDecimal > 0,
            long numeroLargo => numeroLargo > 0,
            int numeroEntero => numeroEntero > 0,
            double numeroDoble => numeroDoble > 0,
            _ => false
        };

        return esPositivo
            ? ValidationResult.Success
            : new ValidationResult(ErrorMessage ?? "El valor debe ser mayor a cero.", [validationContext.MemberName ?? string.Empty]);
    }
}
